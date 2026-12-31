import Form from 'next/form';
// Styles
import styles from './Search.module.css';
// Components
import PixelIcon from '../PixelIcon/PixelIcon';
// Types
import { LIMITS } from '@/lib/types';
type SearchProps = {
    keyword: string;
};

// A plain GET form: Enter works, the search lives in the URL (/gallery?q=...)
// and a new search always starts from the first page.
const Search = ({ keyword }: SearchProps) => {
    return (
        <Form action="/gallery" className={styles.search} key={keyword}>
            <input
                type="text"
                name="q"
                placeholder="Name, author, description"
                aria-label="Search the gallery"
                defaultValue={keyword}
                maxLength={LIMITS.keyword}
                className={`field ${styles.input}`}
            />
            <button type="submit" aria-label="Search" title="Search" className={`btn ${styles.button}`}>
                <PixelIcon name="search" />
            </button>
        </Form>
    );
};

export default Search;
