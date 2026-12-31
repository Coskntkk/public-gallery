'use client'; // Error boundaries must be Client Components

import styles from './message.module.css';

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
    return (
        <div className={styles.message}>
            <h1>Something went wrong</h1>
            <p>The gallery could not be reached. Please try again.</p>
            <button className="btn btn--primary" onClick={() => retry()}>
                Try again
            </button>
        </div>
    );
}
