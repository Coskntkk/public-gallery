// Styles
import styles from './Artifact.module.css';
// Components
import PixelIcon from '../PixelIcon/PixelIcon';
import ShareButton from '../ShareButton/ShareButton';
// Types
import type { ArtifactType } from '@/lib/types';
type ArtifactProps = {
    artifact: ArtifactType;
    /** `card`: a small frame with a name plate, for the gallery wall. `full`: the artwork's own page. */
    variant?: 'card' | 'full';
    /** Set for artworks visible without scrolling, so they are not lazy-loaded. */
    priority?: boolean;
};

function formatDate(iso: string): string {
    // 2024-03-25T10:00:00.000Z -> 25/03/2024
    return iso ? iso.split('T')[0].split('-').reverse().join('/') : '';
}

const Artifact = ({ artifact, variant = 'card', priority = false }: ArtifactProps) => {
    const hasDescription = artifact.description !== 'No description';
    const Name = variant === 'full' ? 'h1' : 'h2';

    return (
        <article className={variant === 'full' ? styles.full : styles.card}>
            {/* The picture is a PNG drawn by our own route, already the right size. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={artifact.imageUrl}
                alt={`${artifact.name} by ${artifact.author}`}
                width={320}
                height={320}
                loading={priority ? 'eager' : 'lazy'}
                className={`frame ${styles.image}`}
            />
            <div className={`panel ${styles.plate}`}>
                <Name className={styles.name}>{artifact.name}</Name>
                {variant === 'full' && (
                    <p className={styles.description}>{hasDescription ? `“${artifact.description}”` : 'No description.'}</p>
                )}
                <p className={styles.author}>by {artifact.author}</p>
                <p className={styles.date}>{formatDate(artifact.createdAt)}</p>
                {variant === 'full' && (
                    <div className={styles.actions}>
                        {/* Drawn from pixel data, so only for works that have it (all of them once migrated). */}
                        {artifact.pixels && (
                            <a href={`${artifact.imageUrl}?w=1024&download=1`} download className="btn">
                                <PixelIcon name="download" size={12} /> Download PNG
                            </a>
                        )}
                        <ShareButton
                            path={`/gallery/${artifact.id}`}
                            title={artifact.name}
                            text={`“${artifact.name}” by ${artifact.author} on Public Gallery`}
                        />
                    </div>
                )}
            </div>
        </article>
    );
};

export default Artifact;
