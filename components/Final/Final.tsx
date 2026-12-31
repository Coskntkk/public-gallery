'use client';

import Link from 'next/link';
// Styles
import styles from './Final.module.css';
// Components
import PixelArt from '../PixelArt/PixelArt';
import PixelIcon from '../PixelIcon/PixelIcon';
import { downloadPng } from '@/lib/download';
import { SITE_URL } from '@/lib/site';
// Types
type FinalProps = {
    pixels: string[];
    size: number;
    /** The name the artwork was posted with; may be empty. */
    name: string;
    artifactId: string;
    onReset: () => void;
};

const Final = ({ pixels, size, name, artifactId, onReset }: FinalProps) => {
    const tweetUrl =
        'https://twitter.com/intent/tweet?' +
        new URLSearchParams({
            text: 'I just created an artwork on Public Gallery! Check it out!',
            url: `${SITE_URL}/gallery/${artifactId}`,
            hashtags: 'pixelart,publicgallery',
        }).toString();

    return (
        <div className={styles.final}>
            <h1 className={styles.title}>Congratulations!</h1>
            <PixelArt colors={pixels} size={size} label="Your artwork" className={`frame ${styles.image}`} />
            <p className={styles.text}>Your art has been posted!</p>
            <div className={styles.actions}>
                <Link className="btn btn--primary btn--block" href={`/gallery/${artifactId}`}>
                    View
                </Link>
                <Link className="btn btn--block" href="/gallery">
                    Explore Gallery
                </Link>
                <button className="btn btn--block" onClick={() => downloadPng(pixels, size, name)}>
                    <PixelIcon name="download" size={12} /> Download PNG
                </button>
                <button className="btn btn--block" onClick={onReset}>
                    Create Another
                </button>
                <a className={styles.share} href={tweetUrl} target="_blank" rel="noreferrer">
                    Share it in a tweet
                </a>
            </div>
        </div>
    );
};

export default Final;
