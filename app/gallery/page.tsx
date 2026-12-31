import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Gallery from '@/components/Gallery/Gallery';
import { listArtifacts, normalizeKeyword, toPositiveInt } from '@/lib/artifacts';
import { LIMITS } from '@/lib/types';
import { galleryHref } from '@/lib/links';

export const metadata: Metadata = {
    title: 'Gallery',
    description: 'Browse pixel art drawn by people from all around the world.',
};

type Props = {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function GalleryPage({ searchParams }: Props) {
    const query = await searchParams;
    const page = toPositiveInt(query.page, 1);
    const keyword = normalizeKeyword(query.q);

    const { items, total } = await listArtifacts({ page, keyword });
    const totalPages = Math.max(1, Math.ceil(total / LIMITS.pageSize));
    // A page number past the end (an old link, a hand-typed URL) lands on the last page.
    if (page > totalPages) redirect(galleryHref(totalPages, keyword));

    return <Gallery artifacts={items} total={total} page={page} totalPages={totalPages} keyword={keyword} />;
}
