# NBT Experience — website

Showcase site for NBT Experience (artist management and talent curation). Two homepages, Offline and Digital, chosen on a split screen at the start.

## Stack

- [Vite](https://vite.dev) static build, plain HTML, CSS and JavaScript
- [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling
- Fonts from Google Fonts: Inter Tight, Manrope, JetBrains Mono

## Run locally

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
npm run preview  # preview the production build
```

## Deploy on Vercel

Import this repository in Vercel. It detects Vite on its own:

- Framework preset: **Vite**
- Build command: `npm run build`
- Output directory: `dist`

Every push to `main` redeploys the live site. Every other branch gets its own preview link.

## Where things are

- `index.html`: all page sections and their styles
- `src/main.js`: intro animation, Offline and Digital switching, swipe deck, work collage, project view, enquiry form
- `public/img/`: photos (colour-graded samples for now); `public/img/t/`: small thumbnails used by the intro
- `public/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`: icons

## Still to do

- Replace sample photos with NBT's real event photos
- Connect the enquiry form to an email or form service (it shows a preview message for now)
