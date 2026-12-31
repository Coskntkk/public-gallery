// Styles
import styles from './Loading.module.css';

// Four pixels lighting up in turn.
const Loading = () => {
    return (
        <div className={styles.loading} role="status">
            <div className={styles.loading__pixels} aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
            </div>
            <p className={styles.loading__text}>Loading...</p>
        </div>
    );
};

export default Loading;
