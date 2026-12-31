import type { NextRequest } from 'next/server';
import { getArtifact } from '@/lib/artifacts';
import { renderPng } from '@/lib/png';
import { BACKGROUND_COLOR } from '@/lib/site';
import { pngFileName } from '@/lib/filename';

const DEFAULT_WIDTH = 640;
const MAX_WIDTH = 1024;
// Social preview card: the artwork centered on the page background.
const CARD = { width: 1200, height: 630, art: 480 };

/**
 * The artwork as a PNG, drawn from its pixel data.
 *   /gallery/<id>/image.png          640px wide
 *   /gallery/<id>/image.png?w=640    any width from the artwork's own size up to 1024px
 *   /gallery/<id>/image.png?card=1   1200x630 social preview
 *   add &download=1 to any of them to get it as a file named after the artwork
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    let artifact;
    try {
        artifact = await getArtifact(id);
    } catch (error) {
        console.error(error);
        return new Response('Could not load the artifact', { status: 500 });
    }
    if (!artifact) return new Response('Not found', { status: 404 });
    if (!artifact.pixels || !artifact.size) {
        // Legacy work: only the Imgur screenshot exists.
        return artifact.url ? Response.redirect(artifact.url, 302) : new Response('Not found', { status: 404 });
    }

    const query = request.nextUrl.searchParams;
    let png: Buffer;
    if (query.has('card')) {
        png = renderPng(artifact.pixels, artifact.size, {
            scale: Math.floor(CARD.art / artifact.size),
            width: CARD.width,
            height: CARD.height,
            background: BACKGROUND_COLOR,
        });
    } else {
        const requested = parseInt(query.get('w') ?? '', 10);
        const width = Number.isFinite(requested) ? Math.min(Math.max(requested, artifact.size), MAX_WIDTH) : DEFAULT_WIDTH;
        png = renderPng(artifact.pixels, artifact.size, { scale: Math.max(1, Math.round(width / artifact.size)) });
    }

    const headers: Record<string, string> = {
        'Content-Type': 'image/png',
        'Content-Length': String(png.length),
        // An artwork never changes after it is posted.
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    };
    if (query.has('download')) {
        headers['Content-Disposition'] = `attachment; filename="${pngFileName(artifact.name)}"`;
    }
    return new Response(new Uint8Array(png), { headers });
}
