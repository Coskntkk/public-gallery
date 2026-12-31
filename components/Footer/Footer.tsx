// Styles
import styles from './Footer.module.css';

const Footer = () => {
    return (
        <footer className={styles.footer}>
            <div className={styles.footer__links}>
                <span>2022 @dimaetor</span>
                <a href="https://github.com/Coskntkk">Github</a>
                <a href="https://github.com/Coskntkk/public-gallery">Repository</a>
                <a href="https://twitter.com/dimaetor">Twitter</a>
                <a
                    href="https://www.buymeacoffee.com/coskntkk"
                    target="_blank"
                    rel="noreferrer"
                    className={styles.footer__coffee}
                >
                    Buy Me A Coffee
                </a>
            </div>
        </footer>
    );
};

export default Footer;
