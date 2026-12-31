// Browser-side calls to our own API.
import type { ApiResponse, NewArtifactInput } from './types';

/** Posts a new artwork. Resolves with the server's answer; `data` is the new artwork's id. */
export async function postArtifact(input: NewArtifactInput): Promise<ApiResponse<string>> {
    try {
        const response = await fetch('/api/artifacts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input),
        });
        return (await response.json()) as ApiResponse<string>;
    } catch {
        return { success: false, message: 'Could not reach the server. Check your connection and try again.', data: null };
    }
}
