// Shapes shared by the server and the browser. Keep this file free of server-only imports.

export type ArtifactType = {
    id: string;
    name: string;
    description: string;
    author: string;
    createdAt: string;
    /** Pixels per side, or null for a legacy work that only has an Imgur screenshot. */
    size: number | null;
    /** Pixel data (see lib/pixels.ts), or null for a legacy work. */
    pixels: string | null;
    /** Where to load the picture from: our own PNG route, or Imgur for a legacy work. */
    imageUrl: string;
    /** Legacy Imgur link. Empty on works created after the remaster. */
    url: string;
};

export type NewArtifactInput = {
    name: string;
    description: string;
    author: string;
    size: number;
    pixels: string;
};

export type ApiResponse<T> = {
    success: boolean;
    message: string;
    data: T | null;
    total?: number;
};

export const LIMITS = {
    name: 40,
    author: 30,
    description: 200,
    keyword: 50,
    pageSize: 12,
    maxPageSize: 48,
} as const;
