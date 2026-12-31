import Link from 'next/link';
// Styles
import styles from './Pagination.module.css';
// Components
import PixelIcon from '../PixelIcon/PixelIcon';
import { galleryHref } from '@/lib/links';
// Types
type PaginationProps = {
    currentPage: number;
    totalPages: number;
    keyword: string;
};

const Pagination = ({ currentPage, totalPages, keyword }: PaginationProps) => {
    // Nothing to page through.
    if (totalPages <= 1) return null;

    const step = (direction: 'previous' | 'next') => {
        const page = direction === 'previous' ? currentPage - 1 : currentPage + 1;
        const enabled = page >= 1 && page <= totalPages;
        const content =
            direction === 'previous' ? (
                <>
                    <PixelIcon name="chevron" size={12} /> Previous
                </>
            ) : (
                <>
                    Next <PixelIcon name="chevron" size={12} flip />
                </>
            );
        return enabled ? (
            <Link href={galleryHref(page, keyword)} className="btn">
                {content}
            </Link>
        ) : (
            <span className="btn" aria-disabled="true">
                {content}
            </span>
        );
    };

    return (
        <nav className={styles.pagination} aria-label="Gallery pages">
            {step('previous')}
            <span className={styles.page}>
                {currentPage} / {totalPages}
            </span>
            {step('next')}
        </nav>
    );
};

export default Pagination;
