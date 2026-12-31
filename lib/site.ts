/** Public address of the site, used for share links and social previews. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://100px-gallery.vercel.app').replace(/\/+$/, '');
export const SITE_NAME = 'Public Gallery';
export const SITE_DESCRIPTION =
    'Public Gallery is a place where you can create, share and browse 16x16 pixel art with the world.';
/** Page background, also used around artworks in social preview images. */
export const BACKGROUND_COLOR = '#393e46';
/** The site's own social preview image: a wall of the latest artworks (app/card.png). */
export const SITE_CARD = { url: '/card.png', width: 1200, height: 630, alt: 'The latest pixel art on Public Gallery' };
