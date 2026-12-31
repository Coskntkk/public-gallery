// Pixel data format
// An artwork is stored as `size` (pixels per side) plus `pixels`: a lowercase
// hex string, 6 characters per pixel, row by row from the top left, no "#".

/** Side length of every newly created artwork. */
export const CANVAS_SIZE = 16;
/** Sizes accepted for stored artworks (10 = works migrated from the original 10x10 canvas). */
export const ALLOWED_SIZES = [10, 16] as const;
export const BLANK_COLOR = '#ffffff';

const HEX_PIXELS = /^[0-9a-f]+$/;
const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function blankCanvas(size: number = CANVAS_SIZE): string[] {
    return new Array(size * size).fill(BLANK_COLOR);
}

export function isValidPixels(pixels: unknown, size: unknown): pixels is string {
    return (
        typeof pixels === 'string' &&
        typeof size === 'number' &&
        (ALLOWED_SIZES as readonly number[]).includes(size) &&
        pixels.length === size * size * 6 &&
        HEX_PIXELS.test(pixels)
    );
}

/** `['#ff0000', ...]` -> `'ff0000...'`. Throws on anything that is not a #rrggbb color. */
export function encodePixels(colors: string[]): string {
    let out = '';
    for (const color of colors) {
        if (!HEX_COLOR.test(color)) throw new Error(`Invalid color: ${color}`);
        out += color.slice(1).toLowerCase();
    }
    return out;
}

/** `'ff0000...'` -> `['#ff0000', ...]` */
export function decodePixels(pixels: string): string[] {
    const colors: string[] = [];
    for (let i = 0; i < pixels.length; i += 6) {
        colors.push('#' + pixels.slice(i, i + 6));
    }
    return colors;
}

/** True when every pixel has the same color, i.e. nothing was drawn. */
export function isUniform(pixels: string): boolean {
    const first = pixels.slice(0, 6);
    for (let i = 6; i < pixels.length; i += 6) {
        if (pixels.slice(i, i + 6) !== first) return false;
    }
    return true;
}

export type PixelRun = { x: number; y: number; width: number; color: string };

/** Merges horizontal neighbours of the same color, so a drawing needs far fewer shapes. */
export function toRuns(colors: string[], size: number): PixelRun[] {
    const runs: PixelRun[] = [];
    for (let y = 0; y < size; y++) {
        let start = 0;
        for (let x = 1; x <= size; x++) {
            if (x === size || colors[y * size + x] !== colors[y * size + start]) {
                runs.push({ x: start, y, width: x - start, color: colors[y * size + start] });
                start = x;
            }
        }
    }
    return runs;
}

// ------------------------------------------------------------ editor tools

/** Which mirror lines are on: `vertical` mirrors left and right, `horizontal` top and bottom. */
export type Symmetry = 'none' | 'vertical' | 'horizontal' | 'both';

/** The cell itself plus its mirror images under `symmetry`, without duplicates. */
export function mirrorIndexes(index: number, size: number, symmetry: Symmetry): number[] {
    const x = index % size;
    const y = Math.floor(index / size);
    const flippedX = size - 1 - x;
    const flippedY = size - 1 - y;
    const cells = [index];
    if (symmetry === 'vertical' || symmetry === 'both') cells.push(y * size + flippedX);
    if (symmetry === 'horizontal' || symmetry === 'both') cells.push(flippedY * size + x);
    if (symmetry === 'both') cells.push(flippedY * size + flippedX);
    return [...new Set(cells)];
}

/**
 * Paint bucket: recolors the area of touching, same-colored cells around `start`.
 * Cells touch along their edges, not their corners. Returns the same array when
 * nothing changes.
 */
export function floodFill(colors: string[], size: number, start: number, color: string): string[] {
    const target = colors[start];
    if (target === undefined || target === color) return colors;
    const next = [...colors];
    const queue = [start];
    next[start] = color;
    while (queue.length) {
        const index = queue.pop()!;
        const x = index % size;
        const neighbours = [index - size, index + size];
        if (x > 0) neighbours.push(index - 1);
        if (x < size - 1) neighbours.push(index + 1);
        for (const neighbour of neighbours) {
            if (neighbour >= 0 && neighbour < next.length && next[neighbour] === target) {
                next[neighbour] = color;
                queue.push(neighbour);
            }
        }
    }
    return next;
}
