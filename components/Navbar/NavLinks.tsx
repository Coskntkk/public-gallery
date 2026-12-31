'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
// Styles
import styles from './Navbar.module.css';

const LINKS = [
    { href: '/create', label: 'Create' },
    { href: '/gallery', label: 'Gallery' },
];

// The links, with the current section marked.
const NavLinks = () => {
    const pathname = usePathname();
    return (
        <nav className={styles.navbar__links} aria-label="Main">
            {LINKS.map(({ href, label }) => {
                const current = pathname === href || pathname.startsWith(href + '/');
                return (
                    <Link
                        key={href}
                        href={href}
                        className={current ? styles.navbar__link__current : styles.navbar__link}
                        aria-current={current ? 'page' : undefined}
                    >
                        {label}
                    </Link>
                );
            })}
        </nav>
    );
};

export default NavLinks;
