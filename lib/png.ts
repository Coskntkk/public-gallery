import { deflateSync } from 'node:zlib';

// Minimal PNG writer for pixel art: 8-bit RGB, no dependencies.

const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        table[n] = c >>> 0;
    }
    return table;
})();

function crc32(buf: Buffer): number {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
}

function hexToRgb(hex: string): [number, number, number] {
    const value = parseInt(hex.replace('#', ''), 16);
    return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
}

type RenderOptions = {
    /** Output pixels per artwork pixel. */
    scale: number;
    /** Canvas size. Defaults to the artwork's own size; a larger canvas centers the artwork. */
    width?: number;
    height?: number;
    /** Canvas color around the artwork, `#rrggbb`. */
    background?: string;
};

/** Renders stored pixel data (see lib/pixels.ts) to a PNG file. */
export function renderPng(pixels: string, size: number, options: RenderOptions): Buffer {
    const scale = Math.max(1, Math.floor(options.scale));
    const art = size * scale;
    const width = Math.max(options.width ?? art, art);
    const height = Math.max(options.height ?? art, art);
    const offsetX = Math.floor((width - art) / 2);
    const offsetY = Math.floor((height - art) / 2);
    const [bgR, bgG, bgB] = hexToRgb(options.background ?? '#ffffff');

    // One background row and one row per artwork row, reused for every scanline.
    const stride = 1 + width * 3; // leading filter byte
    const backgroundRow = Buffer.alloc(stride);
    for (let x = 0; x < width; x++) {
        backgroundRow[1 + x * 3] = bgR;
        backgroundRow[2 + x * 3] = bgG;
        backgroundRow[3 + x * 3] = bgB;
    }
    const artRows: Buffer[] = [];
    for (let y = 0; y < size; y++) {
        const row = Buffer.from(backgroundRow);
        for (let x = 0; x < size; x++) {
            const at = (y * size + x) * 6;
            const [r, g, b] = hexToRgb(pixels.slice(at, at + 6));
            for (let s = 0; s < scale; s++) {
                const px = 1 + (offsetX + x * scale + s) * 3;
                row[px] = r;
                row[px + 1] = g;
                row[px + 2] = b;
            }
        }
        artRows.push(row);
    }

    const raw = Buffer.alloc(stride * height);
    for (let y = 0; y < height; y++) {
        const artY = y - offsetY;
        const row = artY >= 0 && artY < art ? artRows[Math.floor(artY / scale)] : backgroundRow;
        row.copy(raw, y * stride);
    }

    const header = Buffer.alloc(13);
    header.writeUInt32BE(width, 0);
    header.writeUInt32BE(height, 4);
    header[8] = 8; // bit depth
    header[9] = 2; // color type: RGB
    return Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        chunk('IHDR', header),
        chunk('IDAT', deflateSync(raw, { level: 9 })),
        chunk('IEND', Buffer.alloc(0)),
    ]);
}
