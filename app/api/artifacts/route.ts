import type { NextRequest } from 'next/server';
import { createArtifact, listArtifacts, normalizeKeyword, parseNewArtifact, toPositiveInt } from '@/lib/artifacts';
import { allowPost } from '@/lib/rateLimit';
import { LIMITS } from '@/lib/types';
import type { ApiResponse, ArtifactType } from '@/lib/types';

// A 16x16 drawing plus its texts is about 2 KB; anything far beyond that is not a drawing.
const MAX_BODY_BYTES = 8 * 1024;

function json<T>(body: ApiResponse<T>, status = 200) {
    return Response.json(body, { status });
}

export async function GET(request: NextRequest) {
    try {
        const query = request.nextUrl.searchParams;
        const { items, total } = await listArtifacts({
            page: toPositiveInt(query.get('page'), 1),
            limit: toPositiveInt(query.get('limit'), LIMITS.pageSize, LIMITS.maxPageSize),
            keyword: normalizeKeyword(query.get('keyword')),
        });
        return json<ArtifactType[]>({ success: true, message: 'Artifacts found', data: items, total });
    } catch (error) {
        console.error(error);
        return json({ success: false, message: 'Could not load artifacts', data: null }, 500);
    }
}

export async function POST(request: NextRequest) {
    try {
        const text = await request.text();
        if (text.length > MAX_BODY_BYTES) {
            return json({ success: false, message: 'Request is too large', data: null }, 413);
        }
        let body: unknown;
        try {
            body = JSON.parse(text);
        } catch {
            return json({ success: false, message: 'Request body must be JSON', data: null }, 400);
        }
        const parsed = parseNewArtifact(body);
        if (!parsed.ok) return json({ success: false, message: parsed.message, data: null }, 400);

        if (!(await allowPost(request))) {
            return json(
                { success: false, message: 'You are posting too fast. Please try again in a few minutes.', data: null },
                429
            );
        }
        const id = await createArtifact(parsed.value);
        return json<string>({ success: true, message: 'Artifact created', data: id }, 201);
    } catch (error) {
        console.error(error);
        return json({ success: false, message: 'Could not save the artifact', data: null }, 500);
    }
}
