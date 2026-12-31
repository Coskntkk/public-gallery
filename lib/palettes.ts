// Ready-made color sets for the editor. Each has at most 16 colors, as lowercase #rrggbb.

export type Palette = { id: string; name: string; colors: string[] };

export const PALETTES: Palette[] = [
    {
        // The gallery's original swatches (Arne 16).
        id: 'classic',
        name: 'Classic',
        colors: [
            '#000000', '#9d9d9d', '#ffffff', '#be2633', '#e06f8b', '#493c2b', '#a46422', '#eb8931',
            '#f7e26b', '#2f484e', '#44891a', '#a3ce27', '#1b2632', '#005784', '#31a2f2', '#b2dcef',
        ],
    },
    {
        id: 'pico-8',
        name: 'PICO-8',
        colors: [
            '#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8',
            '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa',
        ],
    },
    {
        id: 'sweetie-16',
        name: 'Sweetie 16',
        colors: [
            '#1a1c2c', '#5d275d', '#b13e53', '#ef7d57', '#ffcd75', '#a7f070', '#38b764', '#257179',
            '#29366f', '#3b5dc9', '#41a6f6', '#73eff7', '#f4f4f4', '#94b0c2', '#566c86', '#333c57',
        ],
    },
    {
        id: 'pocket-green',
        name: 'Pocket green',
        colors: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
    },
    {
        id: 'grayscale',
        name: 'Grayscale',
        colors: ['#000000', '#242424', '#494949', '#6d6d6d', '#929292', '#b6b6b6', '#dbdbdb', '#ffffff'],
    },
];

const KEY = 'public-gallery:palette:v1';

/** The palette the visitor used last time, or the first one. Browser only. */
export function loadPaletteId(): string {
    try {
        const saved = window.localStorage.getItem(KEY);
        if (saved && PALETTES.some((palette) => palette.id === saved)) return saved;
    } catch {
        // No storage: the choice simply does not carry over to the next visit.
    }
    return PALETTES[0].id;
}

export function savePaletteId(id: string): void {
    try {
        window.localStorage.setItem(KEY, id);
    } catch {
        // See above.
    }
}
