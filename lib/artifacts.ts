import { isValidObjectId } from 'mongoose';
import connectMongo from './db';
import Artifact from '../models/artifact';
import type { ArtifactDoc } from '../models/artifact';
import { CANVAS_SIZE, isUniform, isValidPixels } from './pixels';
import { LIMITS } from './types';
import type { ArtifactType, NewArtifactInput } from './types';

type StoredArtifact = ArtifactDoc & { _id: unknown };

function toArtifact(doc: StoredArtifact): ArtifactType {
    const id = String(doc._id);
    const hasPixels = isValidPixels(doc.pixels, doc.size);
    return {
        id,
        name: doc.name || 'Untitled',
        description: doc.description || 'No description',
        author: doc.author || 'Anonymous',
        createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : '',
        size: hasPixels ? doc.size! : null,
        pixels: hasPixels ? doc.pixels! : null,
        imageUrl: hasPixels ? `/gallery/${id}/image.png` : doc.url || '',
        url: doc.url || '',
    };
}

function escapeRegex(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Reads a positive whole number from a query value, falling back when it is missing or nonsense. */
export function toPositiveInt(value: unknown, fallback: number, max = Number.MAX_SAFE_INTEGER): number {
    const parsed = typeof value === 'string' ? parseInt(value, 10) : NaN;
    if (!Number.isFinite(parsed) || parsed < 1) return fallback;
    return Math.min(parsed, max);
}

export function normalizeKeyword(value: unknown): string {
    return typeof value === 'string' ? value.trim().slice(0, LIMITS.keyword) : '';
}

type ListOptions = { page?: number; limit?: number; keyword?: string };

export async function listArtifacts({ page = 1, limit = LIMITS.pageSize, keyword = '' }: ListOptions = {}) {
    await connectMongo();
    const filter = keyword
        ? (() => {
              // The keyword is matched literally: user input never reaches MongoDB as a pattern.
              const pattern = { $regex: escapeRegex(keyword), $options: 'i' };
              return { $or: [{ name: pattern }, { description: pattern }, { author: pattern }] };
          })()
        : {};
    const [docs, total] = await Promise.all([
        Artifact.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
        Artifact.countDocuments(filter),
    ]);
    return { items: docs.map(toArtifact), total };
}

export async function getArtifact(id: string): Promise<ArtifactType | null> {
    if (!isValidObjectId(id)) return null;
    await connectMongo();
    const doc = await Artifact.findById(id).lean();
    return doc ? toArtifact(doc) : null;
}

export async function createArtifact(input: NewArtifactInput): Promise<string> {
    await connectMongo();
    const created = await Artifact.create(input);
    return String(created._id);
}

type Parsed = { ok: true; value: NewArtifactInput } | { ok: false; message: string };

function cleanText(value: unknown): string | null {
    if (value === undefined || value === null) return '';
    if (typeof value !== 'string') return null;
    // Drop control characters, collapse runs of spaces.
    return value
        .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')
        .replace(/[ \t]+/g, ' ')
        .trim();
}

/** Checks a request body for POST /api/artifacts and fills in the defaults. */
export function parseNewArtifact(body: unknown): Parsed {
    if (typeof body !== 'object' || body === null) return { ok: false, message: 'Invalid request body' };
    const { name, description, author, size, pixels } = body as Record<string, unknown>;

    const fields = { name: cleanText(name), description: cleanText(description), author: cleanText(author) };
    for (const key of ['name', 'description', 'author'] as const) {
        const text = fields[key];
        if (text === null) return { ok: false, message: `${key} must be text` };
        if (text.length > LIMITS[key]) {
            return { ok: false, message: `${key} can be at most ${LIMITS[key]} characters` };
        }
    }

    if (size !== CANVAS_SIZE || !isValidPixels(pixels, size)) {
        return { ok: false, message: `pixels must be a ${CANVAS_SIZE}x${CANVAS_SIZE} drawing` };
    }
    if (isUniform(pixels)) return { ok: false, message: 'The canvas is empty. Draw something first!' };

    return {
        ok: true,
        value: {
            name: fields.name || 'Untitled',
            description: fields.description || 'No description',
            author: fields.author || 'Anonymous',
            size,
            pixels,
        },
    };
}
