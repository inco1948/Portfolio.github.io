# Dana M. — Product Design Portfolio

Lead product designer, designing for humans [For now].

A single-page portfolio: an animated hero statement, a stacking deck of project cards (Bizzabo, Flare), case studies, and an About page with skills and mindset.

## Stack

React 19, TypeScript, Vite, Tailwind CSS v4, lucide-react.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install --legacy-peer-deps
npm run dev
```

Then open http://localhost:3000.

## Build

```bash
npm run build
```

The static site is written to `dist/`. Deploy that folder to any static host (GitHub Pages, Netlify, Vercel).

To export a single self-contained `index.html` (images inlined, opens by double-click):

```bash
npx vite build --base=./
python3 scripts/export-index.py dist ../index.html
```

## Structure

- `src/data/portfolio.ts` — all copy and project data
- `src/components/` — hero, header, work stack, project covers, case study, About
- `public/assets/` — project images and logos
- `motion/` — source files for the Registration builder showreel (not used by the site)
