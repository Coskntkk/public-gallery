import Link from 'next/link';
import Image from 'next/image';
// Styles
import styles from './Navbar.module.css';
// Components
import NavLinks from './NavLinks';

const Navbar = () => {
    return (
        <header className={styles.navbar}>
            <div className={styles.navbar__inner}>
                <Link href="/" className={styles.navbar__logo}>
                    <Image src="/logo.png" alt="" width={36} height={36} className="pixelated" />
                    <span>Public Gallery</span>
                </Link>
                <NavLinks />
            </div>
        </header>
    );
};

export default Navbar;
