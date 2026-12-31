'use client';

import { useEffect, useRef, useState } from 'react';
// Components
import PixelIcon from '../PixelIcon/PixelIcon';
// Types
type ShareButtonProps = {
    /** The page to share, as a path on this site: `/gallery/<id>`. */
    path: string;
    title: string;
    /** A sentence to go with the link, where the share sheet has room for one. */
    text: string;
    className?: string;
};
type Feedback = 'copied' | 'failed' | null;

// Opens the device's share sheet where there is one (phones, Safari, Windows);
// elsewhere copies the link and says so on the button.
const ShareButton = ({ path, title, text, className = '' }: ShareButtonProps) => {
    // States
    const [feedback, setFeedback] = useState<Feedback>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    // Handlers
    const handleShare = async () => {
        const url = new URL(path, window.location.origin).toString();
        if (typeof navigator.share === 'function') {
            try {
                await navigator.share({ title, text, url });
                return;
            } catch (error) {
                // Closing the sheet is not a failure; anything else falls back to copying.
                if (error instanceof DOMException && error.name === 'AbortError') return;
            }
        }
        let copied = false;
        try {
            await navigator.clipboard.writeText(url);
            copied = true;
        } catch {
            // No clipboard access (an insecure page, or permission refused).
        }
        setFeedback(copied ? 'copied' : 'failed');
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setFeedback(null), 2500);
    };

    return (
        <button type="button" className={`btn ${className}`} onClick={handleShare}>
            <PixelIcon name="share" size={12} />{' '}
            {/* Announced to screen readers when it changes. */}
            <span aria-live="polite">
                {feedback === 'copied' ? 'Link copied!' : feedback === 'failed' ? 'Could not copy' : 'Share'}
            </span>
        </button>
    );
};

export default ShareButton;
