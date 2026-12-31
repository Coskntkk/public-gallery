import Link from 'next/link';
// Styles
import styles from './ArtifactPage.module.css';
// Components
import Artifact from '../Artifact/Artifact';
import PixelIcon from '../PixelIcon/PixelIcon';
// Types
import type { ArtifactType } from '@/lib/types';

const ArtifactPage = ({ artifact }: { artifact: ArtifactType }) => {
    return (
        <div className={styles.artifactPage}>
            <Link href="/gallery" className={styles.back}>
                <PixelIcon name="chevron" size={12} />
                Back to the gallery
            </Link>
            <Artifact artifact={artifact} variant="full" priority />
        </div>
    );
};

export default ArtifactPage;
