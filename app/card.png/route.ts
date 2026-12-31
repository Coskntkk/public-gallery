import { listArtifacts } from '@/lib/artifacts';
import { renderWallPng } from '@/lib/png';
import { BACKGROUND_COLOR, SITE_CARD } from '@/lib/site';

const COLUMNS = 4;
const ROWS = 2;

/**
 * The social preview image of the site itself (home, gallery and create pages):
 * the latest artworks, framed, on the page background. 1200x630.
 * An artwork's own page uses /gallery/<id>/image.png?card=1 instead.
 */
export async function GET() {
    let tiles: { pixels: string; size: number }[] = [];
    let loaded = true;
    try {
        // A few more than needed, in case some are old works without pixel data.
        const { items } = await listArtifacts({ limit: COLUMNS * ROWS * 3 });
        tiles = items
            .flatMap((item) => (item.pixels && item.size ? [{ pixels: item.pixels, size: item.size }] : []))
            .slice(0, COLUMNS * ROWS);
    } catch (error) {
        // Without the database the wall is drawn empty rather than not at all.
        console.error('Card: could not load the latest artworks:', error instanceof Error ? error.message : error);
        loaded = false;
    }

    const png = renderWallPng(tiles, {
        width: SITE_CARD.width,
        height: SITE_CARD.height,
        columns: COLUMNS,
        rows: ROWS,
        art: 240, // 15 output pixels per pixel at 16x16, 24 at 10x10
        frame: [
            { color: '#14171c', width: 3 },
            { color: '#a46422', width: 9 },
        ],
        background: BACKGROUND_COLOR,
        empty: '#222831',
    });
    return new Response(new Uint8Array(png), {
        headers: {
            'Content-Type': 'image/png',
            'Content-Length': String(png.length),
            // New artworks reach the card within the hour; an empty wall is not kept.
            'Cache-Control': loaded ? 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400' : 'no-store',
        },
    });
}
