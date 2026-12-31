import Link from 'next/link';
// Styles
import styles from './Gallery.module.css';
// Components
import Artifact from '../Artifact/Artifact';
import Search from '../Search/Search';
import Pagination from '../Pagination/Pagination';
// Types
import type { ArtifactType } from '@/lib/types';
type GalleryProps = {
    artifacts: ArtifactType[];
    total: number;
    page: number;
    totalPages: number;
    keyword: string;
};

const Gallery = ({ artifacts, total, page, totalPages, keyword }: GalleryProps) => {
    const noun = total === 1 ? 'artwork' : 'artworks';

    return (
        <div className={styles.gallery}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Gallery</h1>
                    <p className={styles.count}>
                        {keyword ? (
                            <>
                                <span className={styles.number}>{total}</span> {noun} found for “{keyword}” ·{' '}
                                <Link href="/gallery" className={styles.link}>
                                    show all
                                </Link>
                            </>
                        ) : (
                            <>
                                <span className={styles.number}>{total}</span> {noun} on the wall
                            </>
                        )}
                    </p>
                </div>
                <Search keyword={keyword} />
            </header>

            {artifacts.length === 0 ? (
                <div className={styles.empty}>
                    <h2>No artworks found</h2>
                    <Link href="/create" className="btn btn--primary">
                        Create one
                    </Link>
                </div>
            ) : (
                <div className={styles.wall}>
                    {artifacts.map((artifact, index) => (
                        <Link href={`/gallery/${artifact.id}`} key={artifact.id} className={styles.spot}>
                            <Artifact artifact={artifact} priority={index < 4} />
                        </Link>
                    ))}
                </div>
            )}

            <Pagination currentPage={page} totalPages={totalPages} keyword={keyword} />
        </div>
    );
};

export default Gallery;
