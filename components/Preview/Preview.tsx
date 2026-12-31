import React from 'react';
// Styles
import styles from './Preview.module.css';
// Components
import PixelArt from '../PixelArt/PixelArt';
// Types
import { LIMITS } from '@/lib/types';
type Form = {
    name: string;
    description: string;
    author: string;
};
type PreviewProps = {
    pixels: string[];
    size: number;
    form: Form;
    setForm: (form: Form) => void;
    error: string | null;
    onBack: () => void;
    handleFinish: (e: React.FormEvent<HTMLFormElement>) => void;
};

const Preview = ({ pixels, size, form, setForm, error, onBack, handleFinish }: PreviewProps) => {
    return (
        <div className={styles.preview}>
            <PixelArt colors={pixels} size={size} label="Your drawing" className={`frame ${styles.image}`} />
            <form className={`panel ${styles.form}`} onSubmit={handleFinish}>
                <h1 className={styles.title}>Sign your art</h1>
                <div className={styles.group}>
                    <label htmlFor="name">What is the name of your art? (optional)</label>
                    <input
                        id="name"
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="field"
                        placeholder="Untitled"
                        maxLength={LIMITS.name}
                    />
                </div>
                <div className={styles.group}>
                    <label htmlFor="description">Describe your art (optional)</label>
                    <textarea
                        id="description"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        className="field"
                        rows={3}
                        maxLength={LIMITS.description}
                    />
                </div>
                <div className={styles.group}>
                    <label htmlFor="author">Who are you? (optional)</label>
                    <input
                        id="author"
                        type="text"
                        value={form.author}
                        onChange={(e) => setForm({ ...form, author: e.target.value })}
                        className="field"
                        placeholder="Anonymous"
                        maxLength={LIMITS.author}
                    />
                </div>
                {error && (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                )}
                <div className={styles.actions}>
                    <button className="btn" type="button" onClick={onBack}>
                        Back to drawing
                    </button>
                    <button className="btn btn--primary" type="submit">
                        Post
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Preview;
