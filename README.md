# KALYAN CHAKARAVARTHI

A luxury fashion photography portfolio for **Kalyan Chakaravarthi** — fashion,
editorial and portrait photographer.

Built to read as a fashion magazine and a digital exhibition rather than a
business website: the photographs are the site, and everything else is in
service of them.

Frontend only. No backend, no database, no tracking. The build output is a
folder of static files.

---

## Quick start

Requires **Node 20.19+ or 22.12+**.

```bash
npm install
npm run images:optimize   # only if public/images/optimized/ is empty
npm run dev               # http://localhost:5173
```

## Commands

| Command                     | What it does                                     |
| --------------------------- | ------------------------------------------------ |
| `npm run dev`               | Development server                               |
| `npm run build`             | Typecheck, then production build to `dist/`      |
| `npm run preview`           | Serve the production build                       |
| `npm run typecheck`         | `tsc -b`                                         |
| `npm run lint` / `lint:fix` | ESLint                                           |
| `npm run format`            | Prettier                                         |
| `npm run images:optimize`   | Process new master photographs                   |
| `npm run images:force`      | Re-encode everything                             |
| `npm run hero`              | Rebuild the landing studio plates                |
| `npm run branding`          | Regenerate favicon, touch icon, OG image         |
| `npm run seo`               | robots.txt, and sitemap.xml once a domain is set |
| `npm run test:e2e`          | Playwright, all browsers, against the built site |

On Windows the preview server locks `dist/`; `bash scripts/dev-server.sh`
stops it, rebuilds and restarts in one step.

---

## Stack

React 19 · Vite 8 · TypeScript 6 · MUI 9 · React Router 7 · Motion 14 ·
Lenis · PhotoSwipe 5 · Sharp · Playwright

---

## Where things are

```
assets-source/originals/   master photographs — never modified, never deployed
public/images/optimized/   generated web variants
src/config/site.ts         brand and contact details — the only copy
src/data/photographs.ts    curated photography metadata
src/theme/tokens.ts        every design token
doc/                       full documentation
```

## Adding photographs

1. Drop the masters into `assets-source/originals/`
2. `npm run images:optimize`
3. Add an entry to `src/data/photographs.ts` with alt text, category and
   collection

Nothing else changes — layout, filters, collection covers and counts are all
derived.

---

## Documentation

| Document                                                               | Covers                                 |
| ---------------------------------------------------------------------- | -------------------------------------- |
| [`doc/CLAUDE.md`](doc/CLAUDE.md)                                       | Project rules — read this first        |
| [`doc/DESIGN_SYSTEM.md`](doc/DESIGN_SYSTEM.md)                         | Colour, type, spacing, components      |
| [`doc/ARCHITECTURE.md`](doc/ARCHITECTURE.md)                           | Stack, structure, decisions            |
| [`doc/IMAGE_OPTIMIZATION.md`](doc/IMAGE_OPTIMIZATION.md)               | The photography pipeline               |
| [`doc/IMAGE_OPTIMIZATION_REPORT.md`](doc/IMAGE_OPTIMIZATION_REPORT.md) | Per-photograph results                 |
| [`doc/ANIMATION_GUIDELINES.md`](doc/ANIMATION_GUIDELINES.md)           | Motion tokens and rules                |
| [`doc/RESPONSIVE_GUIDELINES.md`](doc/RESPONSIVE_GUIDELINES.md)         | Breakpoints and behaviour              |
| [`doc/DEPLOYMENT.md`](doc/DEPLOYMENT.md)                               | Build and hosting                      |
| [`doc/TEST_REPORT.md`](doc/TEST_REPORT.md)                             | Verified test results                  |
| [`doc/TASK_STATUS.html`](doc/TASK_STATUS.html)                         | Progress dashboard — open in a browser |

---

## Status

- **318 Playwright tests passing** across Chromium, Firefox, WebKit, Pixel 7
  and iPhone 14
- **Lighthouse desktop:** 100 performance / 100 accessibility / 100 best
  practices / 100 SEO
- **Lighthouse mobile:** 96 / 100 / 100 / 100
- **Photography:** 253.97 MB of masters → 4.01 MB delivered, a 98.4% reduction

Before going live, set `seo.siteUrl` in `src/config/site.ts` and run
`npm run seo -- --site-url=https://your-domain.com`.

---

## Credit

All photographs © Kalyan Chakaravarthi. They are not licensed for reuse.
