# Architecture

A static, frontend-only photography portfolio. No backend, no database, no
authentication, no server runtime. The build output is a folder of files.

---

## Stack

| Package                 | Version | Role                        |
| ----------------------- | ------- | --------------------------- |
| react / react-dom       | 19.3.1  | UI                          |
| vite                    | 8.4.1   | Build (Rolldown bundler)    |
| typescript              | 6.0.3   | Types, strict               |
| @mui/material           | 9.6.0   | Components and theming      |
| @emotion/react / styled | 11.14.x | Styling engine              |
| react-router-dom        | 7.18.7  | Routing                     |
| motion                  | 14.14.0 | Animation                   |
| lenis                   | 1.3.30  | Smooth scrolling            |
| photoswipe              | 5.4.4   | Full-screen viewer          |
| lucide-react            | 1.87.0  | Icons                       |
| sharp                   | 0.35.6  | Build-time image processing |
| @playwright/test        | 1.65.2  | E2E and responsive testing  |
| eslint                  | 10.16.0 | Linting                     |
| prettier                | 3.10.2  | Formatting                  |

### Version decisions

**TypeScript 6, not 7.** TypeScript 7.0.2 is the current release, but
`typescript-eslint` declares `typescript < 6.1.0`. 6.0.3 is the newest version
the whole toolchain agrees on; pinning to 7 would mean dropping type-aware
linting.

**Vite 8 on Node 20.20.** Vite 8 requires `^20.19.0 || >=22.12.0`, which this
environment satisfies. Vite 8 bundles with Rolldown, so chunking uses
`output.codeSplitting.groups` rather than Rollup's `manualChunks`.

**Fonts from npm, not a CDN.** Fontsource ships the same WOFF2 files Google
serves. The latin-subset variable files were copied into `src/assets/fonts/`
and the package removed, so the fonts are genuinely local, versioned with the
repo, and involve no third-party request.

**No icon package for Instagram.** Lucide v1 removed brand icons, and the
design forbids the Instagram gradient anyway, so the glyph is drawn by hand in
`src/assets/icons/InstagramIcon.tsx` on the same 24px grid and stroke weight as
every other icon.

---

## Folder structure

```
assets-source/originals/        master photographs (never deployed)
doc/                            documentation and TASK_STATUS.html
public/
  images/optimized/<slug>/      generated AVIF / WebP / JPEG variants
  images/hero/                  generated landing studio plates
  favicon.svg  apple-touch-icon.png  og-image.jpg
  robots.txt  _headers  _redirects
scripts/
  image-optimization/           config, optimizer, branding + hero-plate generators
  generate-seo.mjs  shot.mjs  smoke.mjs  cls-report.mjs  stats.mjs
  dev-server.sh                 stop, rebuild, restart (Windows lock workaround)
src/
  assets/branding/              KC monogram, as a component and as SVG files
  assets/fonts/                 self-hosted variable WOFF2
  assets/icons/                 hand-drawn icons
  components/
    animations/variants.ts      every Motion variant
    common/                     PhotoImage, SectionLabel, PageTransition, …
    gallery/                    layout engine, grid, hero, marquee, carousel*
    layout/                     RootLayout, Header, Footer
    navigation/                 NavLink, MobileMenu
  config/site.ts                single source of brand truth
  constants/navigation.ts       routes and nav items
  data/
    photographs.ts              curated metadata — human-owned
    generated/image-manifest.ts technical metadata — machine-owned
    generated/hero-plate.ts     landing plate manifest — machine-owned
    gallery.ts                  derived model
  features/lightbox/            PhotoSwipe integration and skin
  hooks/                        scroll, motion preference, document metadata
  pages/                        one file per route
  routes/AppRoutes.tsx          the route table
  theme/                        tokens.ts and theme.ts
  styles/                       global.css and fonts.css
  types/                        domain types and module augmentation
  utils/                        small shared helpers
tests/e2e/                      the Playwright suite
```

\* `PeekCarousel` is no longer mounted. The homepage's "Selected work" section
was removed on request and took its only consumer with it; the component is
kept intact rather than deleted. `src/features/contact/` is gone for the same
reason — the contact page's enquiry form was removed, and nothing else used
it.

---

## Component architecture

Three layers, deliberately kept apart.

### Presentation

`components/common/` and `components/navigation/` — components that know how
something looks and nothing about where the data came from. `PhotoImage` is the
only way a photograph is ever rendered, so responsive delivery, placeholders
and layout-shift prevention are solved once.

### Composition

`components/gallery/` — components that arrange photographs.
`layout.ts` holds the packing algorithm as pure functions with no React in
them, which makes it trivially testable and reusable.

### Pages

`pages/` — route-level components that select data and compose sections. They
hold no layout algorithms and no styling primitives.

### The shell

`RootLayout` owns the skip link, header, routed outlet and footer, and is the
single place the scroll engine and scroll restoration are mounted.

The footer sits **inside** the Suspense boundary. Outside it, a route whose
chunk is still downloading left a short page with the footer near the top;
anyone who scrolled in that window saw it shoved far down the moment the route
mounted — a 0.3 CLS and a broken-looking page.

---

## Routing

`react-router-dom` with `BrowserRouter`. Every route except the homepage is a
lazily loaded chunk.

| Path          | Page                         |
| ------------- | ---------------------------- |
| `/`           | Home (eager — the LCP route) |
| `/work`       | Work                         |
| `/work/:slug` | → redirects to `/work`       |
| `/about`      | About                        |
| `/contact`    | Contact                      |
| `/privacy`    | Privacy                      |
| `*`           | NotFound (noindex)           |

The homepage is imported eagerly because splitting it would add a round trip
before the first photograph.

`/work/:slug` is kept only as a redirect. Collections were removed — the
portfolio is one sequence now — but those URLs had been published and were in
the live sitemap, so they resolve to `/work` with `replace` rather than 404.
They are no longer in `sitemap.xml`; nothing links to them.

While a lazy chunk is in flight the route renders `PageFallback`, which draws
the shape every page shares in the navigation capsule's glass and reserves a
full viewport so the footer cannot render high and then drop.

Static hosting needs an SPA fallback so a direct hit or a refresh on a deep
route resolves — see `DEPLOYMENT.md`.

---

## Theme architecture

```
tokens.ts  ─┬─→  theme.ts     (MUI: palette, typography, components)
            └─→  global.css   (CSS custom properties)
```

One definition, two consumers. MUI's type system is extended in
`src/types/mui.d.ts` (breakpoints) and inside `theme.ts` (the `editorial`
palette slot and the `display` / `nav` / `label` typography variants), so
custom tokens are type-checked at the call site.

---

## Photography data model

```
assets-source/originals/
        │  npm run images:optimize
        ▼
public/images/optimized/          +   src/data/generated/image-manifest.ts
                                          │  (machine-owned)
src/data/photographs.ts  ─────────────────┤  (human-owned)
                                          ▼
                                  src/data/gallery.ts
                                          │
                  photographs · featuredPhotographs ·
                  compositionPhotographs · heroPhotograph
```

The split matters: regenerating technical metadata can never clobber curated
alt text, and editing curated metadata can never desynchronise dimensions from
the files on disk.

`gallery.ts` derives everything else — the ordered library and the featured
set. A photograph with no curated entry still appears with safe fallbacks, so
dropping in a file cannot break the site; the corollary is that taking one off
the site means `excludeFromGallery: true`, not a deleted master.

Category is still carried on every photograph, for the structured data, but
nothing on the site reads it: the portfolio is one sequence under a single
heading, ordered by hand in `photographs.ts`.

Types are in `src/types/photography.ts`: `GeneratedImage` (machine),
`PhotographMeta` (human), `Photograph` (merged). There is no `Collection`
type and no `CategoryFilter`; both were deleted with the feature.

---

## Hooks and utilities

| Hook                      | Responsibility                                                 |
| ------------------------- | -------------------------------------------------------------- |
| `useSmoothScroll`         | Mounts Lenis (lerp 0.08); `setScrollLocked`, `scrollToElement` |
| `useScrollRestoration`    | Top on a new route; browser behaviour on back/forward          |
| `usePrefersReducedMotion` | Live OS preference via `useSyncExternalStore`                  |
| `useIsLowPoweredDevice`   | Core count and pointer heuristic                               |
| `useDocumentMeta`         | Per-route title, description, canonical, Open Graph            |
| `useLightbox`             | Lazily loads PhotoSwipe and manages the viewer                 |

| Utility             | Responsibility                                      |
| ------------------- | --------------------------------------------------- |
| `utils/focus.ts`    | `suppressFocusScroll` — focus without a scroll jump |
| `gallery/layout.ts` | Row packing, column counts, `sizes`, `cappedWidth`  |

---

## State management

React state and props only. No Redux, no Zustand, no Context beyond MUI's
theme provider.

The entire data set is static and known at build time, so there is nothing to
fetch, cache or invalidate. Gallery filtering is one `useState` holding a
category; the viewer is a ref inside a hook. Introducing a state library here
would add a concept without removing one.

---

## Frontend-only decisions

| Requirement        | How it is met without a server                                                           |
| ------------------ | ---------------------------------------------------------------------------------------- |
| Contact            | `mailto:`, `tel:` and an Instagram link. No form that pretends to send.                  |
| Metadata per route | Applied imperatively by `useDocumentMeta`; tags are tracked and replaced, never appended |
| Structured data    | `Person` and `ImageObject` JSON-LD injected once                                         |
| Sitemap            | Generated by `npm run seo` once a domain is known                                        |
| Image optimization | Build-time, by Sharp                                                                     |
| Analytics          | None. The privacy policy says so, and it is true.                                        |

---

## Build output

```
dist/index.html
dist/assets/*.js            hashed, immutable
dist/assets/*.css
dist/assets/*.woff2
dist/images/optimized/**    copied from public/
```

Vendor code is split into long-lived chunks — `react`, `mui`, `motion`,
`lightbox` — so an application change does not invalidate 180 KB of framework
in every visitor's cache. Route chunks are produced by `React.lazy`.

Gzipped first load: ~206 KB of JavaScript and CSS. The lightbox chunk
(16.5 KB) is fetched only when a visitor first opens a photograph.
