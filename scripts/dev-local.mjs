// Runs the site locally without any setup: starts a throwaway in-memory MongoDB,
// fills it with a few sample artworks and starts `next dev` against it.
//
//   yarn dev:local
//
// Nothing is kept when it stops. To work against a real database instead, put
// MONGO_URI in .env and use `yarn dev`.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SIZE = 16;

/** Turns 16 rows of 16 characters into pixel data, using `palette` to map characters to colors. */
function draw(rows, palette) {
    if (rows.length !== SIZE || rows.some((row) => row.length !== SIZE)) throw new Error('Sample art must be 16x16');
    return rows.map((row) => [...row].map((char) => palette[char]).join('')).join('');
}

const HEART = [
    '................',
    '................',
    '..###....###....',
    '.#####..#####...',
    '.############...',
    '.############...',
    '.############...',
    '..##########....',
    '...########.....',
    '....######......',
    '.....####.......',
    '......##........',
    '................',
    '................',
    '................',
    '................',
];
const SMILEY = [
    '................',
    '....########....',
    '...##########...',
    '..############..',
    '.##############.',
    '.###oo####oo###.',
    '.###oo####oo###.',
    '.##############.',
    '.##############.',
    '.##o########o##.',
    '.###o######o###.',
    '..###oooooo###..',
    '...##########...',
    '....########....',
    '................',
    '................',
];
const TREE = [
    '................',
    '......####......',
    '....########....',
    '...##########...',
    '..############..',
    '..############..',
    '..############..',
    '...##########...',
    '....########....',
    '.......oo.......',
    '.......oo.......',
    '.......oo.......',
    '.......oo.......',
    '~~~~~~~oo~~~~~~~',
    '~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~',
];

const samples = [
    ['Heart', 'Made with love', 'sample', draw(HEART, { '.': 'ffffff', '#': 'be2633' })],
    ['Smiley', 'No description', 'Anonymous', draw(SMILEY, { '.': '31a2f2', '#': 'f7e26b', o: '000000' })],
    ['Tree', 'A tree on a hill', 'sample', draw(TREE, { '.': 'b2dcef', '#': '44891a', o: '493c2b', '~': 'a3ce27' })],
    ['Night heart', 'No description', 'Anonymous', draw(HEART, { '.': '1b2632', '#': 'e06f8b' })],
    ['Autumn', 'The same tree, later', 'sample', draw(TREE, { '.': 'f7e26b', '#': 'eb8931', o: '493c2b', '~': 'a46422' })],
    ['Ghost', 'boo', 'sample', draw(SMILEY, { '.': '000000', '#': 'ffffff', o: '9d9d9d' })],
    ['Blue heart', 'No description', 'sample', draw(HEART, { '.': 'b2dcef', '#': '005784' })],
    ['Winter', 'Snow everywhere', 'sample', draw(TREE, { '.': '9d9d9d', '#': 'ffffff', o: '493c2b', '~': 'ffffff' })],
    ['Sunny', 'No description', 'Anonymous', draw(SMILEY, { '.': 'ffffff', '#': 'eb8931', o: '493c2b' })],
    ['Green heart', 'No description', 'sample', draw(HEART, { '.': '2f484e', '#': 'a3ce27' })],
];

const mongo = await MongoMemoryServer.create();
const uri = mongo.getUri('public-gallery');

await mongoose.connect(uri);
const now = Date.now();
await mongoose.connection.collection('artifacts').insertMany([
    ...samples.map(([name, description, author, pixels], index) => ({
        name,
        description,
        author,
        size: SIZE,
        pixels,
        createdAt: new Date(now - index * 3_600_000),
    })),
    // A work from before the remaster: no pixel data, only a picture link.
    {
        name: 'Old house',
        description: 'A legacy work without pixel data',
        author: 'sample',
        url: '/logo.png',
        createdAt: new Date(now - 30 * 86_400_000),
    },
]);
await mongoose.disconnect();
console.log(`In-memory MongoDB ready with ${samples.length + 1} sample artworks.`);

const next = spawn(
    process.execPath,
    [path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next'), 'dev', ...process.argv.slice(2)],
    {
        cwd: root,
        stdio: 'inherit',
        env: { ...process.env, MONGO_URI: uri, NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000' },
    }
);

let stopping = false;
async function stop(code = 0) {
    if (stopping) return;
    stopping = true;
    next.kill();
    await mongo.stop();
    process.exit(code);
}
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
next.on('exit', (code) => stop(code ?? 0));
