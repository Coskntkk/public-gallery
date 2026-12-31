import HomePage from '@/components/HomePage/HomePage';
import { listArtifacts } from '@/lib/artifacts';
import type { ArtifactType } from '@/lib/types';

// The wall of recent artworks is rebuilt at most once a minute.
export const revalidate = 60;

const WALL_SIZE = 16;

export default async function Home() {
    let recent: ArtifactType[] = [];
    try {
        recent = (await listArtifacts({ limit: WALL_SIZE })).items;
    } catch (error) {
        // The home page still works without the database; it just has no wall.
        console.error('Home: could not load the latest artworks:', error instanceof Error ? error.message : error);
    }
    return <HomePage recent={recent} />;
}
