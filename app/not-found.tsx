import Link from 'next/link';
import styles from './message.module.css';

export default function NotFound() {
    return (
        <div className={styles.message}>
            <h1>Nothing here</h1>
            <p>This page or artwork does not exist.</p>
            <Link href="/gallery" className="btn btn--primary">
                Back to the gallery
            </Link>
        </div>
    );
}
