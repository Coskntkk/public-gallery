import type { Metadata, Viewport } from 'next';
import { Pixelify_Sans, Quicksand } from 'next/font/google';
import './globals.css';
import styles from './layout.module.css';
import Navbar from '@/components/Navbar/Navbar';
import Footer from '@/components/Footer/Footer';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, SITE_CARD } from '@/lib/site';

// latin-ext: artwork names are often Turkish.
const bodyFont = Quicksand({ subsets: ['latin', 'latin-ext'], display: 'swap', variable: '--font-body' });
const pixelFont = Pixelify_Sans({ subsets: ['latin', 'latin-ext'], display: 'swap', variable: '--font-pixel' });

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
    description: SITE_DESCRIPTION,
    // Pages that set their own `openGraph` (an artwork's page) replace this one whole.
    openGraph: { siteName: SITE_NAME, type: 'website', images: [SITE_CARD] },
    twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
    themeColor: '#222831',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={`${bodyFont.variable} ${pixelFont.variable}`}>
            <body>
                <Navbar />
                <main className={styles.main}>{children}</main>
                <Footer />
            </body>
        </html>
    );
}
