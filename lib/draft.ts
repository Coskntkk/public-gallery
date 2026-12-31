// The drawing in progress, kept in this browser so a reload or a closed tab loses nothing.
import { CANVAS_SIZE, decodePixels, encodePixels, isUniform, isValidPixels } from './pixels';

const KEY = 'public-gallery:draft:v1';

/** The saved drawing, or null when there is none (or the browser gives no storage). */
export function loadDraft(): string[] | null {
    try {
        const saved = JSON.parse(window.localStorage.getItem(KEY) ?? 'null');
        if (saved && saved.size === CANVAS_SIZE && isValidPixels(saved.pixels, saved.size)) {
            return decodePixels(saved.pixels);
        }
    } catch {
        // Private mode, blocked storage or a damaged entry: start from a blank canvas.
    }
    return null;
}

/** Saves the drawing. A blank canvas is not a draft: saving one removes whatever was stored. */
export function saveDraft(colors: string[]): void {
    try {
        const pixels = encodePixels(colors);
        if (isUniform(pixels)) window.localStorage.removeItem(KEY);
        else window.localStorage.setItem(KEY, JSON.stringify({ size: CANVAS_SIZE, pixels }));
    } catch {
        // Nothing to do: the drawing simply is not kept across reloads.
    }
}

export function clearDraft(): void {
    try {
        window.localStorage.removeItem(KEY);
    } catch {
        // See above.
    }
}
