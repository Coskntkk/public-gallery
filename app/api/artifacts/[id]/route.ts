import { getArtifact } from '@/lib/artifacts';
import type { ApiResponse, ArtifactType } from '@/lib/types';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const artifact = await getArtifact(id);
        if (!artifact) {
            const body: ApiResponse<ArtifactType> = { success: false, message: 'No artifact found', data: null };
            return Response.json(body, { status: 404 });
        }
        const body: ApiResponse<ArtifactType> = { success: true, message: 'Artifact found', data: artifact };
        return Response.json(body);
    } catch (error) {
        console.error(error);
        const body: ApiResponse<ArtifactType> = { success: false, message: 'Could not load the artifact', data: null };
        return Response.json(body, { status: 500 });
    }
}
