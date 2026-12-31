// One-time migration: turns the old Imgur screenshots into pixel data.
//
// Before the remaster every artwork was a screenshot of the canvas uploaded to
// Imgur. This script reads each screenshot back into its grid of colors and
// stores `size` + `pixels` on the artwork (see lib/pixels.ts). The Imgur link is
// kept, so nothing is lost and the step can be repeated.
//
//   yarn migrate                      dry run against MongoDB (MONGO_URI from .env or the environment)
//   yarn migrate --write              the same, then saves the result to MongoDB
//   yarn migrate --from-api <site>    dry run without database access, reading the list from <site>/api/artifacts
//
// Every run writes migration-preview.html: each original next to its conversion.
// Works that do not convert cleanly are listed, left untouched and keep showing
// their Imgur picture.
import { inflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const CANDIDATE_SIZES = [10, 16];
// The canvas grew from 10x10 to 16x16 on this day; used only when the picture itself cannot tell.
const SIXTEEN_SINCE = new Date('2024-02-11T20:17:37Z');
// A conversion is trusted when at least this share of the screenshot matches it.
const MIN_MATCH = 0.97;
const PREVIEW_FILE = 'migration-preview.html';

const args = process.argv.slice(2);
const shouldWrite = args.includes('--write');
const apiIndex = args.indexOf('--from-api');
const apiBase = apiIndex >= 0 ? args[apiIndex + 1]?.replace(/\/+$/, '') : null;
if (apiIndex >= 0 && !apiBase) fail('--from-api needs the site address, e.g. --from-api https://example.com');
if (apiBase && shouldWrite) fail('--write needs database access: drop --from-api and set MONGO_URI.');

function fail(message) {
    console.error(message);
    process.exit(1);
}

// ---------------------------------------------------------------- PNG reading

/** Decodes an 8-bit, non-interlaced PNG into RGBA bytes. */
function decodePng(file) {
    const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (file.length < 8 || signature.some((byte, i) => file[i] !== byte)) {
        const kind = file[0] === 0xff && file[1] === 0xd8 ? 'a JPEG' : file.subarray(0, 4).toString('latin1') === 'GIF8' ? 'a GIF' : 'not a PNG';
        throw new Error(`the picture is ${kind}`);
    }
    let width = 0, height = 0, bitDepth = 0, colorType = 0, interlace = 0;
    let palette = null, transparency = null;
    const data = [];
    for (let at = 8; at + 8 <= file.length; ) {
        const length = file.readUInt32BE(at);
        const type = file.toString('latin1', at + 4, at + 8);
        const body = file.subarray(at + 8, at + 8 + length);
        if (type === 'IHDR') {
            width = body.readUInt32BE(0);
            height = body.readUInt32BE(4);
            bitDepth = body[8];
            colorType = body[9];
            interlace = body[12];
        } else if (type === 'PLTE') palette = body;
        else if (type === 'tRNS') transparency = body;
        else if (type === 'IDAT') data.push(body);
        else if (type === 'IEND') break;
        at += 12 + length;
    }
    const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType];
    if (!channels || bitDepth !== 8 || interlace) {
        throw new Error(`unsupported PNG (color type ${colorType}, ${bitDepth}-bit${interlace ? ', interlaced' : ''})`);
    }
    const raw = inflateSync(Buffer.concat(data));
    const stride = width * channels;
    const pixels = Buffer.alloc(height * stride);
    for (let y = 0; y < height; y++) {
        const filter = raw[y * (stride + 1)];
        const line = y * (stride + 1) + 1;
        for (let x = 0; x < stride; x++) {
            const left = x >= channels ? pixels[y * stride + x - channels] : 0;
            const up = y > 0 ? pixels[(y - 1) * stride + x] : 0;
            const upLeft = x >= channels && y > 0 ? pixels[(y - 1) * stride + x - channels] : 0;
            let predicted = 0;
            if (filter === 1) predicted = left;
            else if (filter === 2) predicted = up;
            else if (filter === 3) predicted = (left + up) >> 1;
            else if (filter === 4) {
                const p = left + up - upLeft;
                const pa = Math.abs(p - left), pb = Math.abs(p - up), pc = Math.abs(p - upLeft);
                predicted = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
            }
            pixels[y * stride + x] = (raw[line + x] + predicted) & 0xff;
        }
    }
    /** Color at (x, y) as [r, g, b], with any transparency blended onto white like the old canvas. */
    const colorAt = (x, y) => {
        const at = y * stride + x * channels;
        let r, g, b, a = 255;
        if (colorType === 3) {
            const index = pixels[at];
            [r, g, b] = [palette[index * 3], palette[index * 3 + 1], palette[index * 3 + 2]];
            if (transparency && index < transparency.length) a = transparency[index];
        } else if (colorType === 0 || colorType === 4) {
            r = g = b = pixels[at];
            if (colorType === 4) a = pixels[at + 1];
        } else {
            [r, g, b] = [pixels[at], pixels[at + 1], pixels[at + 2]];
            if (colorType === 6) a = pixels[at + 3];
        }
        if (a === 255) return [r, g, b];
        const blend = (value) => Math.round((value * a + 255 * (255 - a)) / 255);
        return [blend(r), blend(g), blend(b)];
    };
    return { width, height, colorAt };
}

// ------------------------------------------------------------- grid recovery

const toHex = ([r, g, b]) => [r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('');
const distance = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);

/** Reads the picture as a size x size grid: each cell takes the most common of nine samples inside it. */
function readGrid(image, size) {
    const cells = [];
    let disagreeing = 0;
    for (let cy = 0; cy < size; cy++) {
        for (let cx = 0; cx < size; cx++) {
            const votes = new Map();
            for (const fy of [0.25, 0.5, 0.75]) {
                for (const fx of [0.25, 0.5, 0.75]) {
                    const x = Math.min(image.width - 1, Math.floor(((cx + fx) * image.width) / size));
                    const y = Math.min(image.height - 1, Math.floor(((cy + fy) * image.height) / size));
                    const hex = toHex(image.colorAt(x, y));
                    votes.set(hex, (votes.get(hex) ?? 0) + 1);
                }
            }
            const [winner, count] = [...votes].sort((a, b) => b[1] - a[1])[0];
            disagreeing += 9 - count;
            cells.push(winner);
        }
    }
    return { size, pixels: cells.join(''), disagreement: disagreeing / (size * size * 9) };
}

/** Share of the screenshot that has the color the grid says it should have. Cell edges are skipped. */
function matchShare(image, grid) {
    let same = 0, total = 0;
    const step = Math.max(1, Math.floor(image.width / 160));
    for (let y = 0; y < image.height; y += step) {
        for (let x = 0; x < image.width; x += step) {
            const gx = (x * grid.size) / image.width, gy = (y * grid.size) / image.height;
            const inX = gx % 1, inY = gy % 1;
            if (inX < 0.15 || inX > 0.85 || inY < 0.15 || inY > 0.85) continue; // borders and anti-aliasing
            const at = (Math.floor(gy) * grid.size + Math.floor(gx)) * 6;
            const expected = [0, 2, 4].map((offset) => parseInt(grid.pixels.slice(at + offset, at + offset + 2), 16));
            total++;
            if (distance(image.colorAt(x, y), expected) <= 24) same++;
        }
    }
    return total ? same / total : 0;
}

function convert(image, createdAt) {
    if (Math.abs(image.width - image.height) > Math.max(image.width, image.height) * 0.03) {
        throw new Error(`the picture is not square (${image.width}x${image.height})`);
    }
    const grids = CANDIDATE_SIZES.map((size) => readGrid(image, size));
    grids.sort((a, b) => a.disagreement - b.disagreement);
    let best = grids[0];
    if (grids[1] && grids[1].disagreement - grids[0].disagreement < 0.002) {
        // Both sizes fit (large flat shapes): go by which canvas existed when it was drawn.
        const expected = createdAt && new Date(createdAt) < SIXTEEN_SINCE ? 10 : 16;
        best = grids.find((grid) => grid.size === expected) ?? best;
    }
    return { ...best, match: matchShare(image, best) };
}

// ------------------------------------------------------------------- sources

async function loadFromApi(base) {
    const works = [];
    for (let page = 1; ; page++) {
        const response = await fetch(`${base}/api/artifacts?page=${page}&limit=8`);
        if (!response.ok) fail(`Could not read ${base}/api/artifacts (HTTP ${response.status})`);
        const body = await response.json();
        works.push(...body.data.filter((work) => !work.pixels));
        if (body.data.length === 0 || page * 8 >= body.total) return works;
    }
}

async function openDatabase() {
    try {
        process.loadEnvFile();
    } catch {
        // No .env file: MONGO_URI has to come from the environment.
    }
    if (!process.env.MONGO_URI) fail('MONGO_URI is not set. Put it in .env, or use --from-api <site> for a dry run.');
    const { default: mongoose } = await import('mongoose');
    await mongoose.connect(process.env.MONGO_URI);
    const collection = mongoose.connection.collection('artifacts');
    const docs = await collection.find({ pixels: { $exists: false } }).sort({ createdAt: -1 }).toArray();
    const works = docs.map((doc) => ({ id: doc._id, name: doc.name, author: doc.author, createdAt: doc.createdAt, url: doc.url }));
    return { works, collection, close: () => mongoose.disconnect() };
}

async function download(url) {
    for (let attempt = 1; ; attempt++) {
        const response = await fetch(url, { headers: { Accept: 'image/png,image/*' } });
        if (response.ok) return Buffer.from(await response.arrayBuffer());
        if (attempt === 3 || (response.status !== 429 && response.status < 500)) throw new Error(`HTTP ${response.status} from the picture host`);
        await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
}

// -------------------------------------------------------------------- report

const escapeHtml = (text) => String(text ?? '').replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);

function gridSvg({ size, pixels }) {
    let rects = '';
    for (let i = 0; i < size * size; i++) {
        rects += `<rect x="${i % size}" y="${Math.floor(i / size)}" width="1" height="1" fill="#${pixels.slice(i * 6, i * 6 + 6)}"/>`;
    }
    return `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">${rects}</svg>`;
}

function writePreview(results) {
    const cards = results
        .map((result) => {
            const status = result.error
                ? `<b class="bad">Not converted: ${escapeHtml(result.error)}</b>`
                : `${result.grid.size}x${result.grid.size} · ${(result.grid.match * 100).toFixed(1)}% match${result.ok ? '' : ' <b class="bad">needs a look</b>'}`;
            return `<article><h2>${escapeHtml(result.work.name)}</h2><div class="pair"><img src="${result.original ? `data:image/png;base64,${result.original.toString('base64')}` : escapeHtml(result.work.url)}" alt="original">${result.grid ? gridSvg(result.grid) : '<div class="none">—</div>'}</div><p>${status}</p><p class="id">${escapeHtml(result.work.id)}</p></article>`;
        })
        .join('\n');
    writeFileSync(
        PREVIEW_FILE,
        `<!doctype html><meta charset="utf-8"><title>Migration preview</title>
<style>body{font-family:system-ui;background:#393e46;color:#eee;margin:2rem}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:1rem}article{background:#222831;border-radius:8px;padding:1rem}h1{margin-bottom:.25rem}h2{font-size:1rem;margin:0 0 .5rem;color:#d65a31}.pair{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}.pair>*{width:100%;aspect-ratio:1;display:block}.none{display:grid;place-items:center;border:1px dashed #666}p{margin:.5rem 0 0;font-size:.85rem}.id{color:#888;font-family:monospace}.bad{color:#f7e26b}</style>
<h1>Migration preview</h1><p>Left: the Imgur screenshot. Right: the pixel data read from it.</p><br><main>
${cards}
</main>`
    );
}

// ----------------------------------------------------------------------- run

const database = apiBase ? null : await openDatabase();
const works = database ? database.works : await loadFromApi(apiBase);
console.log(`${works.length} artwork(s) without pixel data.`);

const results = [];
for (const work of works) {
    const result = { work, original: null, grid: null, ok: false, error: null };
    try {
        if (!work.url) throw new Error('no picture link');
        // Kept for the preview, so the comparison page works offline.
        result.original = await download(work.url);
        result.grid = convert(decodePng(result.original), work.createdAt);
        result.ok = result.grid.match >= MIN_MATCH;
    } catch (error) {
        result.error = error.message;
    }
    results.push(result);
    const label = `${String(work.id)}  ${String(work.name ?? '').slice(0, 28).padEnd(28)}`;
    if (result.error) console.log(`  skip  ${label} ${result.error}`);
    else console.log(`  ${result.ok ? 'ok  ' : 'look'}  ${label} ${result.grid.size}x${result.grid.size}  ${(result.grid.match * 100).toFixed(1)}% match`);
}

writePreview(results);
const good = results.filter((result) => result.ok);
console.log(`\n${good.length} of ${results.length} convert cleanly. Compare them in ${PREVIEW_FILE}.`);

if (shouldWrite) {
    let saved = 0;
    for (const { work, grid } of good) {
        // Only fills in works that still have no pixel data, so a second run changes nothing.
        const outcome = await database.collection.updateOne(
            { _id: work.id, pixels: { $exists: false } },
            { $set: { size: grid.size, pixels: grid.pixels } }
        );
        saved += outcome.modifiedCount;
    }
    console.log(`Saved pixel data for ${saved} artwork(s). Their Imgur links were kept.`);
} else if (good.length) {
    console.log(database ? 'Dry run: nothing was saved. Run again with --write to save.' : 'Dry run: nothing was saved.');
}
await database?.close();
