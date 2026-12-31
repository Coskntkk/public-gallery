import Link from 'next/link';
import Image from 'next/image';
// Styles
import styles from './HomePage.module.css';
// Types
import type { ArtifactType } from '@/lib/types';
type HomePageProps = {
    /** The newest artworks, newest first. May be empty. */
    recent: ArtifactType[];
};

const WALL_SIZE = 16;

const HomePage = ({ recent }: HomePageProps) => {
    const artworks = recent.filter((artifact) => artifact.imageUrl).slice(0, WALL_SIZE);
    const emptySpots = WALL_SIZE - artworks.length;

    return (
        <div className={styles.homepage}>
            <section className={styles.intro}>
                <p className="eyebrow">16 x 16 pixels</p>
                <h1 className={styles.title}>Public Gallery</h1>
                <p className={styles.description}>
                    A place where you can create and share your pixel art with the world, and browse what everyone
                    else has made. Have fun!
                </p>
                <div className={styles.actions}>
                    <Link href="/create" className="btn btn--primary btn--large">
                        Start drawing
                    </Link>
                    <Link href="/gallery" className={styles.link}>
                        or browse the gallery
                    </Link>
                </div>
            </section>

            {artworks.length > 0 ? (
                <section className={styles.wall} aria-label="Latest artworks">
                    {artworks.map((artifact, index) => (
                        <Link
                            key={artifact.id}
                            href={`/gallery/${artifact.id}`}
                            className={styles.tile}
                            title={`${artifact.name} by ${artifact.author}`}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={artifact.imageUrl}
                                alt={`${artifact.name} by ${artifact.author}`}
                                width={160}
                                height={160}
                                loading={index < 8 ? 'eager' : 'lazy'}
                            />
                        </Link>
                    ))}
                    {/* A young gallery has room left on the wall. */}
                    {Array.from({ length: emptySpots }, (_, index) => (
                        <Link key={index} href="/create" className={styles.spot} aria-label="Draw something for this spot">
                            +
                        </Link>
                    ))}
                </section>
            ) : (
                <Image
                    src="/logo.png"
                    alt="A pixel art house under a blue sky"
                    width={320}
                    height={320}
                    priority
                    className={`frame pixelated ${styles.logo}`}
                />
            )}
        </div>
    );
};

export default HomePage;
