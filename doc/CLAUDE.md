# KALYAN CHAKARAVARTHI — Project Instructions

Persistent rules for anyone, human or AI, working on this repository. The root
`CLAUDE.md` points here. Read this before changing anything.

---

## 1. Objective

A premium fashion photography portfolio for **Kalyan Chakaravarthi**, built to
read as a luxury fashion magazine and a digital photography exhibition — not as
a business website.

The photographs are the site. Everything else is in service of them.

---

## 2. Brand

| Field              | Value                                                              |
| ------------------ | ------------------------------------------------------------------ |
| Website brand name | KALYAN CHAKARAVARTHI                                               |
| Photographer       | Kalyan Chakaravarthi                                               |
| Professional title | Fashion, Editorial & Portrait Photographer                         |
| Monogram           | KC                                                                 |
| Email              | vemulakalyanchakaravarthi@gmail.com                                |
| Phone              | +44 7721554623                                                     |
| Instagram          | [@k_c.photography._](https://www.instagram.com/k_c.photography._/) |

**All of this lives in `src/config/site.ts` and nowhere else.** Never hard-code
a contact detail, a handle or the brand name in a component. Import it.

**Never invent** awards, clients, testimonials, addresses, project briefs,
publication credits or dates. If a fact cannot be established from the assets
in this repository, it does not go on the site.

**Never publish a model's name**, and do not caption photographs with one
either. The portfolio carries no section names, no collection names and no
per-photograph titles: the work is shown as one sequence and identified only
by its alt text, which describes the garment, the light and the composition.

---

## 3. Technology stack

Frontend only. No backend, no database, no authentication, no admin dashboard,
no server runtime. The output is a static site.

| Package           | Version        | Role                          |
| ----------------- | -------------- | ----------------------------- |
| react / react-dom | 19.x           | UI                            |
| vite              | 8.x (Rolldown) | Build                         |
| typescript        | 6.x            | Types, strict mode            |
| @mui/material     | 9.x            | Component system, theming     |
| react-router-dom  | 7.x            | Routing                       |
| motion            | 14.x           | Animation                     |
| lenis             | 1.x            | Smooth scrolling              |
| photoswipe        | 5.x            | Full-screen viewer            |
| lucide-react      | 1.x            | Icons                         |
| sharp             | 0.35.x         | Build-time image optimization |
| @playwright/test  | 1.x            | E2E and responsive testing    |
| eslint / prettier | 10.x / 3.x     | Linting, formatting           |

TypeScript is pinned to 6.x rather than the newer 7.x because
`typescript-eslint` requires `typescript < 6.1.0`; 6.x is the newest release the
whole toolchain agrees on.

Do not add a dependency for something the platform already does well. Lucide v1
ships no brand icons, so the Instagram glyph is drawn by hand in
`src/assets/icons/InstagramIcon.tsx` — that is the pattern to follow.

---

## 4. Design direction

Premium, elegant, minimal, artistic, cinematic, modern, clean, immersive,
timeless.

Roughly **95% visual content, 5% supporting text** on photography pages.

**Never introduce:** generic business layouts, marketing sections, cards with
text under every image, rounded corners on photographs, heavy shadows,
decorative gradients, glassmorphism, excess buttons or icons, or motion that
runs continuously without purpose.

---

## 5. Colour

Defined once in `src/theme/tokens.ts` and mirrored as CSS custom properties in
`src/styles/global.css`. Change them in both or neither.

| Purpose                   | Hex       | Token                                   |
| ------------------------- | --------- | --------------------------------------- |
| Primary ink               | `#111111` | `palette.black` / `--kc-black`          |
| Main background           | `#F8F6F1` | `palette.ivory` / `--kc-ivory`          |
| Secondary surface         | `#FFFFFF` | `palette.white` / `--kc-white`          |
| Accent                    | `#B69B78` | `palette.gold` / `--kc-gold`            |
| Secondary text            | `#777777` | `palette.grey` / `--kc-grey`            |
| Accessible secondary text | `#666666` | `palette.darkGrey` / `--kc-dark-grey`   |
| Cinematic background      | `#0C0C0C` | `palette.deepBlack` / `--kc-deep-black` |
| Hairline borders          | `#E5E0D8` | `palette.warmGrey` / `--kc-warm-grey`   |

Ivory and black dominate. Gold is for hairlines, active states and selected
interactions only — never a fill, never a large area. No other colours.

---

## 6. Typography

- **Headings:** Cormorant Garamond
- **Everything else:** Manrope

Both are self-hosted variable WOFF2, latin subset only, 62 KB total, in
`src/assets/fonts/`. They are never fetched from a third party.

Every size is a `clamp()` in `tokens.ts` → `typeScale`. Never write a raw `px`
font size in a component.

| Role              | Range     |
| ----------------- | --------- |
| Display           | 36 → 96px |
| h1                | 32 → 64px |
| h2                | 28 → 48px |
| h3                | 22 → 36px |
| Body              | 14 → 16px |
| Navigation        | 12 → 13px |
| Labels / captions | 11 → 12px |

Navigation and editorial labels are letter-spaced (`letterSpacing.wide` and
above) and uppercase. Headings are light weight (300) with near-neutral
tracking.

---

## 7. Spacing and layout

All rhythm comes from `tokens.ts` → `spacing` and the CSS variables:

- `--kc-gutter` — page side padding
- `--kc-section` / `--kc-section-tight` — vertical section rhythm
- `--kc-gallery-gap` — space between photographs
- `--kc-header-clearance` — space a page must leave for the floating header
- `--kc-max-width` — 1680px content ceiling

The header is `position: fixed` and occupies no layout space, so **every page
that does not open on its own hero must start with
`pt: 'calc(var(--kc-header-clearance) + var(--kc-section-tight))'`.**

---

## 8. MUI theme rules

The theme in `src/theme/theme.ts` is the only place MUI is configured.

- `shape.borderRadius: 0`; photographs are never rounded
- Every elevation in `shadows` is `none` — this design uses hairlines
- Ripples are disabled globally on `MuiButtonBase`
- `MuiButtonBase` restates the `:focus-visible` gold outline, because MUI's own
  `outline: 0` is injected after the global stylesheet and would otherwise win
  on source order, leaving those controls with no visible focus
- Breakpoints are custom: `xs 0 / sm 480 / md 768 / lg 1024 / xl 1440 / xxl 1600`,
  declared to TypeScript in `src/types/mui.d.ts`

A unitless `borderRadius` in `sx` is **multiplied by `shape.borderRadius`**,
which is 0 here — so `borderRadius: 999` renders as `0px`. Anything that is
meant to be round must be written with units: `borderRadius: '999px'`. The
header capsule and the icon buttons all depend on this.

If a component starts to look like Material Design, the fix belongs in the
theme, not in a one-off `sx` override.

## 9. Photography layout

`src/components/gallery/layout.ts` is the layout engine. It packs photographs
into **justified rows**: every row fills the content width at one shared
height, with each photograph's width proportional to its aspect ratio.

Why this and not a fixed grid or a column masonry:

- natural aspect ratios are preserved, so nothing is stretched or cropped
- wider work automatically claims more width
- rows have no ragged holes
- DOM order matches visual order, so keyboard and screen-reader order is correct
- it is computed from aspect ratios alone — no DOM measurement, no layout shift

Column counts come from `columnsForWidth()`. Panoramic work takes a whole row;
landscape work takes two slots on wide screens and a whole row on narrow ones.

### Sizing rule — important

**Size photographs from the viewport height, not its width.** A 2:3 portrait at
`34vw` is 980px tall on a 1920px screen: the visitor sees a face, not a
photograph. Use `cappedWidth(aspectRatio, heightBudget, maxPx)` from
`layout.ts`, which converts a height budget into a width cap.

Grid items with `justify-self` shrink-wrap, so apply the result as an explicit
`width` (with `maxWidth: '100%'`), not as a `maxWidth`.

A second trap in the same area: inside a flex row, CSS only hands out the whole
of the free space when the `flex-grow` factors **sum to at least 1**. Below
that it gives each item `grow x free` and leaves the rest empty — which is why
a single 2:3 portrait in a one-column gallery row once filled only two thirds
of the width. Use each item's share of the row, not its raw aspect ratio.

### The landing hero is not a photograph on a background

It is one image. `scripts/image-optimization/generate-hero-plate.mjs` rebuilds
the master photograph's own studio around it, producing a "studio plate" in
which background and subject are continuous. There is no boundary to hide — no
rectangle, no blurred stand-in, no gradient pretending to match.

The method matters, and three versions of it have now been written:

1. **Edge replication** — repeating the frame's outer column outward. Produces
   long horizontal streaks, because a column carries the backdrop's own
   vertical light banding.
2. **A 2 x 20 margin sample scaled up** — produces horizontal banding (54px
   steps), a visible rectangle around the photograph (a two-column sample has
   no vignette), and a surround with no grain beside a photograph that has
   some.
3. **What is there now** — the backdrop's **light** is measured from the
   master's margins at 512 rows, left and right kept separate, smoothed,
   extended with a raised cosine, and crossfaded towards a flatter profile
   further out so the wall-to-floor curve does not become a straight horizon
   across the plate. Its **texture** is neutral seeded grain at an amplitude
   measured from the photograph's own backdrop. No tiling, no mirroring, no
   lifted strips: two textures that do not quite agree is what reads as
   patchwork.

On phones the tall plate is **the whole master at the plate's full width** —
nothing cropped, nothing invented at the sides, only a strip of floor below it.

A fourth approach was built and then **rolled back on request**: cutting the
figure out and drawing the studio as CSS gradients. Do not rebuild it without
being asked. What was learned is worth keeping, though:

- The backdrop is a **two-dimensional pool of light** — brightest at about 30%
  across and 37% down, falling to near-black at all four corners, with a second
  pool on the floor. Measured: `#38353b` at its brightest, `#29282e` in the
  left mid-field, `#0f0f12` on the right. Every model that assumed tone varies
  with height alone had to put that difference somewhere, and that is what the
  earlier artefacts were.
- **A cutout cannot work here.** The figure is black hair, black leather, a
  black bag and a thin black stool against a dark grey backdrop, so subject and
  background sit at the same luminance. Raising the threshold shreds the
  figure; lowering it brings the backdrop back as cloud. Sharp has no
  segmentation and an ML matting model is a dependency this project does not
  want.

Do not try to solve the pasted-on look with CSS. Blurring a copy of the
photograph behind itself, tinting the page to match, or feathering edges into a
different background all trade a hard rectangle for a different artefact. And
do not regenerate from a previously generated plate: `npm run hero` always
reads `assets-source/originals/`.

The hero is encoded above the gallery's settings — AVIF q72, WebP q92, JPEG q92
— because a large, dark, nearly flat field is the hardest case there is for a
lossy encoder, and this is the one image the site is judged by. Quality first
on this image; the rest of the library is tuned for bytes.

If the landing photograph changes, run `npm run hero`.

Full rationale in `DESIGN_SYSTEM.md`.

### Orientation handling

Portrait, square, landscape and panoramic are all supported, and new
orientations need no code change — everything derives from the generated
aspect ratio.

- Never stretch, distort, or force a photograph into a square
- Never crop a head, shoes, garment or other important detail
- `object-fit` is only ever `cover` on a box matching the photograph's own ratio
  (which crops nothing) or `contain`
- Nothing on the site crops a photograph. The collection covers that once
  did are gone, and no replacement has been introduced

---

## 10. Image optimization

Masters live in `assets-source/originals/`. **They are never modified, never
deleted, and never deployed.**

`npm run images:optimize` reads them with Sharp and writes AVIF, WebP and JPEG
at every applicable width to `public/images/optimized/`, plus a type-safe
manifest and a report. It is idempotent; `npm run images:force` re-encodes.

- Never upscale beyond the master's resolution
- Portrait work skips the 2560px tier (it is height-constrained on screen)
- EXIF orientation is applied, then all metadata including GPS is stripped
- Everything is delivered as sRGB
- Chroma subsampling is off (4:4:4) — fashion carries saturated fabric colour

Every `<img>` must ship `srcset`, `sizes`, explicit `width`/`height`, a loading
strategy and an inline placeholder. `src/components/common/PhotoImage.tsx` does
all of this; use it rather than writing an `<img>` by hand.

The `sizes` attribute must describe the real rendered width. A wrong `sizes` is
a silent performance bug.

---

## 11. Animation

Every variant lives in `src/components/animations/variants.ts`. Durations and
easings come from `tokens.ts`.

| Interaction     | Duration |
| --------------- | -------- |
| Button press    | 150ms    |
| Hover           | 250ms    |
| Navigation      | 300ms    |
| Image reveal    | 520ms    |
| Page transition | 380ms    |
| Lightbox        | 320ms    |

- Animate `transform` and `opacity` only — never anything that triggers layout
- `MotionConfig reducedMotion="user"` in `App.tsx` makes every Motion animation
  honour the OS preference; CSS transitions each carry their own
  `prefers-reduced-motion` guard
- Scroll-linked movement is small, opposing and desktop-only
- The auto-sliding strip pauses on hover and on focus, and does not run at all
  under reduced motion
- `PeekCarousel` stops autoplaying permanently at the first interaction. It is
  no longer mounted anywhere — the homepage section that used it was removed —
  but the component is kept intact
- **No animation may delay the first photograph from becoming visible**

---

## 12. Smooth scrolling

Lenis is the single scroll engine (`src/hooks/useSmoothScroll.ts`), mounted
once in `RootLayout` so every route shares it. It is disabled under reduced
motion and on coarse pointers, where native momentum is better.

**It runs in lerp mode — `lerp: 0.2`, with no `duration` and no `easing`.**
This matters, because Lenis picks duration/easing whenever both are given and
silently ignores `lerp`. The site previously ran `duration: 1.05` with
`1.001 - 2^(-10t)`, a curve that covers 88% of its distance in the first 30%
of its time and was restarted by every wheel tick, so continuous scrolling
lunged and then crept. Lerp is a constant exponential approach instead: the
page carries the same weight however long you scroll and decelerates
identically every time.

**The value is a tuning decision with a floor.** The number that matters is
the time constant, `1 / (lerp × 60)`: it sets how far behind the wheel the
page runs while scrolling (`velocity × τ`) and how long it crawls afterwards.
`0.08` was tried and rejected as feeling stuck — τ = 208ms gave a third of a
screen of lag and three quarters of a second of creep after the wheel stopped.
Do not lower it below about 0.15 chasing a "richer" feel; past that the lag
stops reading as smoothness and starts reading as lag.

Scrolling stays 1:1. `wheelMultiplier` is 1 and the engine only interpolates
the journey — it never changes how far a gesture moves the page. Do not
"improve" the feel by raising a multiplier; that is a scroll hijack.

Lenis keeps its own interpolated position, so anything that moves the document
by other means must sync it — `setScrollLocked()` does this on both lock and
unlock. Never add a second scroll engine.

`scrollToElement()` is the one way to move the page to something. It measures
the offset from the fixed header's own `bottom` rather than from a token.
**`getComputedStyle().getPropertyValue()` does not resolve `calc()` in a
custom property** — `--kc-header-clearance` comes back as the string
`"calc(0px + 7rem)"` and `parseFloat` gives `NaN` — so code that reads it
silently falls through to its own fallback, which is the magic number it was
written to avoid.

The skip link is deliberately _not_ animated. It is a plain `href="#main"`,
which is a POP navigation that `useScrollRestoration` steps out of, so the
browser jumps instantly. A keyboard user skipping navigation wants to arrive,
not to be taken on a journey.

---

## 13. Responsive requirements

Mobile-first. Verified at 320, 360, 375, 390, 393, 414, 430, 480, 768, 820,
1024, 1280, 1440, 1536, 1920 and 2560px, in portrait and landscape.

Non-negotiable: no horizontal overflow, no clipped content, no overlapping
navigation, no distorted images, touch-friendly controls, safe-area support,
and browser zoom to 200%.

The mobile site must feel independently designed, not compressed. Where the
desktop and mobile presentations genuinely differ, **render one or the other in
JavaScript** — a `display: none` variant still puts its `<img>` elements in the
DOM, where they never load and read as broken.

---

## 14. Folder structure

```
assets-source/originals/   master photographs — never deployed
doc/                       all documentation, incl. TASK_STATUS.html
public/images/optimized/   generated web assets
scripts/image-optimization/ the Sharp pipeline and branding generator
src/assets/                branding, fonts, icons
src/components/            common, layout, gallery, navigation, animations
src/config/                site.ts — the single source of brand truth
src/constants/             navigation
src/data/                  photographs.ts (curated), generated/, gallery.ts (derived)
src/features/lightbox/     the full-screen viewer
src/hooks/  src/pages/  src/routes/  src/theme/  src/styles/  src/types/  src/utils/
tests/e2e/                 the Playwright suite
```

### Naming

- Components `PascalCase.tsx`, one component per file
- Hooks `useThing.ts`, utilities `thing.ts`
- CSS custom properties `--kc-*`, test hooks `data-testid="kebab-case"`

---

## 15. Photography metadata

Two layers, deliberately separated:

1. `src/data/generated/image-manifest.ts` — **machine-owned.** Dimensions,
   ratios, orientation, variants, placeholders. Never edit by hand.
2. `src/data/photographs.ts` — **human-owned.** Alt text, category,
   featured flag, order, caption, presentation.

`src/data/gallery.ts` merges them and derives the ordered library and the
featured set. A photograph with no curated entry still appears, using safe
fallbacks, so dropping in a file never breaks the site.

**To add photographs:** drop masters into `assets-source/originals/`, run
`npm run images:optimize`, then add entries to `photographs.ts`. No gallery
component should need to change.

Category is metadata, not navigation. It is carried for the structured data
and for future sorting; nothing on the site reads it. The portfolio page shows
the whole library as one sequence, in `order`, with no filter row, no section
headings and no collection pages. **`order` is the design.** Changing the
number on an entry is how the sequence is edited — rhythm between portrait and
full-length, and between pale and dark backdrops, is set there and nowhere
else.

Two ids are named explicitly rather than derived, because each drives a
layout that only works with the right photograph in it:

| Export                   | Drives                                    |
| ------------------------ | ----------------------------------------- |
| `heroPhotographId`       | the landing plate — see `npm run hero`    |
| `photographerPortraitId` | the About portrait (`excludeFromGallery`) |

There was a third, `compositionIds`, naming the three photographs in the
homepage triptych. That section was removed on request and the export went
with it.

**Withdrawing a photograph is `excludeFromGallery: true`, not a deleted
master.** A master left in `assets-source/originals/` with no entry in
`photographs.ts` falls back into the public sequence rather than disappearing
from it, so an entry carrying the exclusion is what actually takes a
photograph off the site — and it puts it back in one line.

---

## 16. Accessibility

Target WCAG 2.2 AA.

- Semantic HTML, one `<h1>` per page, no skipped heading levels
- Every `<nav>` carries a distinct `aria-label`
- Meaningful alt text on every photograph — describe the garment, the light,
  the composition, not "image"
- A single focus treatment: a 2px gold outline at 3px offset
- The mobile menu is a focus-trapped dialog; Escape closes it; focus returns
- The viewer takes focus the moment it opens, and returns it to the photograph
  that opened it, after teardown completes
- Reduced motion is honoured everywhere
- Decorative duplicates (the second marquee run) are `aria-hidden` and
  `tabIndex={-1}`

---

## 17. Performance targets

Lighthouse 90+ performance, 95+ accessibility / best practices / SEO.
LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms. Measure the **production build**.

- Route-level code splitting; vendor chunks split for long-term caching
- The landing page downloads ~300 KB of imagery, not the library
- Masters are never requested
- Suspense fallbacks reserve real height — a short fallback puts the footer on
  screen and then shoves it down, which is a large and avoidable layout shift

---

## 18. Testing

`npm run test:e2e` runs the Playwright suite against the production build on
Chromium, Firefox, WebKit, Pixel 7 and iPhone 14.

Covered: routing, navigation, the gallery and filtering, the viewer, touch
gestures, responsive layout at 16 widths, accessibility, SEO metadata, layout
shift, and the image payload.

Guidance that has already caught real bugs:

- `locator.click()` scrolls its target into view first. For anything that
  asserts on scroll position, click a point already on screen.
- WebKit leaves links out of the Tab order by default. Tab-sequence assertions
  run on the other engines; the markup is identical.
- PhotoSwipe hides its arrows on touch — swiping is the navigation there.
- A lazily loaded route has no content at the `load` event. Wait for it.

**Never claim responsiveness, accessibility or performance without running the
tests.**

---

## 19. Deployment

The site is live at **<https://kalyanchakaravarthi.vercel.app>**, hosted on
Vercel from `main` of
<https://github.com/vishnu7191/photography-portfolio>.

- **A push to `main` is the deploy.** There is no manual step. Any other
  branch gets a preview URL and leaves production alone.
- Routing, cache headers and the SPA rewrite live in `vercel.json`, not in the
  dashboard. Change hosting behaviour there and push.
- `siteUrl` in `src/config/site.ts` is the production origin. It feeds the
  canonical tags, the absolute `og:url` and `og:image`, and `npm run seo`,
  which writes `public/sitemap.xml`. **If the domain ever changes, update that
  one value and re-run `npm run seo -- --site-url=<new origin>`.**
- Generated images are committed. The build does not regenerate them and the
  masters are not in the repository, so after `npm run images:optimize` or
  `npm run hero` the output has to be committed like any other change.
- Nothing needs secrets or environment variables. If that ever changes, `.env`
  and `.env.*` are already ignored — do not commit one.

Full detail, including the pre-deployment checklist, in `DEPLOYMENT.md`.

---

## 20. Documentation

`doc/` holds everything. Keep it synchronised with the code:

| File                           | Contents                                |
| ------------------------------ | --------------------------------------- |
| `CLAUDE.md`                    | This file                               |
| `DESIGN_SYSTEM.md`             | Colour, type, spacing, components       |
| `ANIMATION_GUIDELINES.md`      | Motion tokens and rules                 |
| `IMAGE_OPTIMIZATION.md`        | The pipeline and how to add photographs |
| `IMAGE_OPTIMIZATION_REPORT.md` | Generated per-photograph results        |
| `RESPONSIVE_GUIDELINES.md`     | Breakpoints and behaviour               |
| `ARCHITECTURE.md`              | Stack, structure, decisions             |
| `DEPLOYMENT.md`                | Build and hosting                       |
| `TEST_REPORT.md`               | Verified results                        |
| `TASK_STATUS.html`             | Standalone progress dashboard           |

Update `TASK_STATUS.html` before starting a major task and immediately after
finishing one. Never mark a task complete without verifying it.

---

## 21. Development workflow

```bash
npm install
npm run images:optimize   # only after adding masters
npm run hero              # only after changing the landing photograph
npm run dev
npm run typecheck && npm run lint && npm run build
npm run test:e2e
```

On Windows, the preview server holds a lock on `dist/`. `bash scripts/dev-server.sh`
stops it, rebuilds and restarts.

Before considering any change done: typecheck clean, lint clean, production
build succeeds, tests pass, and the change has been **looked at** — screenshots,
not assumptions.

Preserve existing work. Do not restructure the design system, rename tokens or
change the approved palette without being asked.
