# Public Gallery (100px Gallery)

Public Gallery is a place where you can create, share and browse 16x16 pixel art with the world.


## Deployment

[Visit site](https://100px-gallery.vercel.app)


## Tech Stack

**Client:** Next.js (App Router), React, TypeScript

**Server:** Next.js route handlers, MongoDB (Mongoose)


## Running locally

```bash
yarn install
yarn dev:local
```

`yarn dev:local` needs no setup: it starts a throwaway in-memory MongoDB with a few sample artworks and runs the site on http://localhost:3000.

To work against a real database, copy `.env.example` to `.env`, fill in `MONGO_URI` and run `yarn dev`.


## The editor

Pencil (B), eraser (E), fill (G) and color picker (I), undo and redo (Ctrl/⌘ Z, Ctrl/⌘ Shift Z), and mirror drawing across one or both axes. The drawing in progress is kept in the browser's local storage until it is posted.

Five ready-made palettes (`lib/palettes.ts`) plus a custom color. A drawing can be saved as a PNG at any point, and every posted artwork has a download button and a share button (the device's share sheet, or a copied link) on its page.

The interface icons are pixel art too: 12x12 grids in `components/PixelIcon/icons.ts`.


## How artworks are stored

An artwork is its pixel data, not a picture: `size` (pixels per side) and `pixels`, a hex string with 6 characters per pixel (see `lib/pixels.ts`). Pictures are drawn from that data on request:

| Address | What you get |
| --- | --- |
| `/gallery/<id>/image.png` | the artwork as a 640px PNG |
| `/gallery/<id>/image.png?w=320` | any width up to 1024px |
| `/gallery/<id>/image.png?card=1` | 1200x630 social preview |
| `...&download=1` | the same picture as a file named after the artwork |
| `/card.png` | 1200x630 social preview of the site itself: the latest eight artworks, framed |


## Migrating works from before the remaster

Older artworks were canvas screenshots uploaded to Imgur. `scripts/migrate-imgur.mjs` reads each screenshot back into pixel data:

```bash
yarn migrate            # dry run, writes migration-preview.html to compare
yarn migrate --write    # saves the pixel data to MongoDB
```

The Imgur links are kept. A work that has not been migrated keeps showing its Imgur picture.


## Authors

- [@Coskntkk](https://www.github.com/Coskntkk)
