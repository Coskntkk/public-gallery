import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ArtifactPage from '@/components/ArtifactPage/ArtifactPage';
import { getArtifact } from '@/lib/artifacts';

type Props = {
    params: Promise<{ id: string }>;
};

// The page and its metadata ask for the same artwork; this makes it one database read.
const loadArtifact = cache(getArtifact);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const artifact = await loadArtifact(id);
    if (!artifact) return { title: 'Not found' };

    const title = artifact.name;
    const description =
        artifact.description === 'No description'
            ? `Pixel art by ${artifact.author}`
            : `“${artifact.description}” — pixel art by ${artifact.author}`;
    const image = artifact.pixels
        ? { url: `/gallery/${id}/image.png?card=1`, width: 1200, height: 630, alt: title }
        : { url: artifact.url, alt: title };

    return {
        title,
        description,
        alternates: { canonical: `/gallery/${id}` },
        openGraph: {
            title,
            description,
            url: `/gallery/${id}`,
            type: 'article',
            publishedTime: artifact.createdAt || undefined,
            images: image.url ? [image] : undefined,
        },
        twitter: {
            card: artifact.pixels ? 'summary_large_image' : 'summary',
            title,
            description,
            images: image.url ? [image.url] : undefined,
        },
    };
}

export default async function ArtifactRoute({ params }: Props) {
    const { id } = await params;
    const artifact = await loadArtifact(id);
    if (!artifact) notFound();
    return <ArtifactPage artifact={artifact} />;
}
