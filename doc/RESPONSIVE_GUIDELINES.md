# Responsive Guidelines

Mobile-first. The mobile site is designed, not compressed — where the two
presentations genuinely differ, they are built separately.

---

## Breakpoints

MUI's defaults are replaced with a set tuned to the devices this site is
tested at. Declared in `src/theme/tokens.ts` and augmented into MUI's
`BreakpointOverrides` in `src/types/mui.d.ts`.

| Key   | Min width | Typical device                   |
| ----- | --------- | -------------------------------- |
| `xs`  | 0         | Phones                           |
| `sm`  | 480       | Large phones                     |
| `md`  | 768       | Tablets, portrait                |
| `lg`  | 1024      | Tablets landscape, small laptops |
| `xl`  | 1440      | Desktops                         |
| `xxl` | 1600      | Large desktops                   |

`lg` is the desktop/mobile dividing line: the navigation switches to a
hamburger below it, and the hero switches presentation.

---

## Gallery behaviour

Column counts come from `columnsForWidth()` in
`src/components/gallery/layout.ts`.

| Viewport    | Columns |
| ----------- | ------- |
| 320–479px   | 1       |
| 480–767px   | 2       |
| 768–1023px  | 2       |
| 1024–1599px | 3       |
| 1600px+     | 4       |

Verified at each boundary by `tests/e2e/responsive.spec.ts`.

These are slot counts, not fixed cells. The justified layout packs each row to
the full content width at one shared height, so a landscape photograph takes
two slots on a wide screen and a whole row on a narrow one, and a panoramic
always takes a row to itself.

---

## The height rule

**Photographs are sized from the viewport height, not its width.**

A 2:3 portrait at `34vw` is 980px tall on a 1920px screen — taller than the
viewport. The visitor sees a face filling the window instead of a photograph.
Sizing by width alone is the single most common way this layout goes wrong.

`cappedWidth(aspectRatio, heightBudget, maxPx)` converts a height budget into a
width cap, since `height = width ÷ ratio`. Current budgets:

| Element             | Height budget | Pixel ceiling |
| ------------------- | ------------- | ------------- |
| Hero, mobile        | 46%           | 460px         |
| Composition frame 1 | 46%           | 330px         |
| Composition frame 2 | 58%           | 420px         |
| Composition frame 3 | 38%           | 280px         |
| Carousel slide      | 52–56%        | 460px         |

Apply the result as an explicit `width` with `maxWidth: '100%'`. Grid items
with `justify-self` shrink-wrap, and a percentage width inside a shrink-wrapped
track collapses to the image's intrinsic size.

---

## Header behaviour

| Width   | Layout                                              |
| ------- | --------------------------------------------------- |
| >= 1024 | Work / About, the centred mark, Contact / Instagram |
| < 1024  | A 44px spacer, the centred mark, a 44px hamburger   |

The mark is centred on the **page**, not on what is left over beside it: the
mobile layout is a `1fr auto 1fr` grid whose left cell is a spacer the exact
width of the menu control.

Two states at every width:

- **At the top of a page** there is no header surface at all — no bar, no
  border, no rule. The navigation sits directly on the content behind it.
- **Once scrolled** (72% of the viewport height on the landing page, 48px
  elsewhere) it becomes a floating glass capsule: translucent ivory, an 18px
  backdrop blur, a hairline edge with a brighter inset highlight along the top,
  and a soft lift.

The header is `position: fixed`, so neither state occupies layout space and
the change between them shifts nothing. Pages that do not open on their own
hero must reserve the room themselves:
`pt: 'calc(var(--kc-header-clearance) + 1.5rem)'`.

Where `backdrop-filter` is unsupported the capsule goes fully opaque rather
than staying translucent, which would leave the type sitting on whatever
happened to scroll underneath.

### The Work page's category filters

One line at every width. Below about 500px the categories exceed the content
width and the row scrolls horizontally with native touch scrolling, its
scrollbar hidden, `overscroll-behavior-x: contain` so a rubber-band at the end
cannot become a back gesture or bounce the page, and the selected category
scrolled into view by setting `scrollLeft` on the row — never
`scrollIntoView`, which walks up the ancestor chain and scrolls the page too.

Edge fades, chevrons and a gold progress bar appear only while the row can
actually move. Verified: no horizontal page overflow at any tested width.

## Typography scaling

Every size is a `clamp()` interpolating between mobile and desktop across
roughly 360px–1600px, so there is no step change at a breakpoint and no size is
ever wrong between two of them. See `DESIGN_SYSTEM.md`.

Text never relies on a media query to stay readable.

---

## Mobile and desktop differences

|                     | Mobile                               | Desktop                                              |
| ------------------- | ------------------------------------ | ---------------------------------------------------- |
| Hero                | Photograph above, work content below | Photograph bleeding off the right edge, content left |
| Hero edges          | All four feathered                   | Inner edge and top feathered                         |
| Navigation          | Hamburger → full-screen dialog       | Inline in the floating pill                          |
| Composition         | Vertical stack, centred              | Asymmetric three-column with overlap                 |
| Scroll-linked drift | Off                                  | On                                                   |
| Smooth scrolling    | Native (better momentum)             | Lenis                                                |
| Carousel slide      | 72vw                                 | Height-capped, ~460px                                |
| Viewer arrows       | Hidden; swipe instead                | Shown                                                |

### Render one, not both

Where the two presentations differ structurally, **choose in JavaScript**, not
with `display: none`. A hidden variant still puts its `<img>` elements in the
DOM, where they never load and show up as broken photographs — and duplicates
every `aria-label`.

`useMediaQuery` evaluates `matchMedia` synchronously on the first client
render, so there is no flash of the wrong layout.

---

## Mandatory requirements

- No horizontal overflow at any width
- No clipped content, no overlapping navigation
- No distorted or stretched photographs
- Touch targets at least 24px (WCAG 2.2 AA), and 44px for primary controls
- Safe-area insets respected (`--kc-safe-*`)
- Portrait and landscape orientation
- Browser zoom to 200%
- Consistent branding at every size

---

## Testing requirements

`tests/e2e/responsive.spec.ts` runs every route at sixteen widths:

**320, 360, 375, 390, 393, 414, 430, 480, 768, 820, 1024, 1280, 1440, 1536,
1920, 2560**

and asserts:

- horizontal overflow ≤ 1px on every route at every width
- no photograph is stretched or distorted
- no broken photographs on screen
- column counts match the table above
- every photograph in a justified row shares one height (±2px)
- the navigation switches correctly at `lg`
- landscape orientation (844×390) fits
- 200% zoom (simulated as a halved viewport) fits
- standalone controls meet the touch-target minimum

Layout assertions run on Chromium only — layout maths is viewport-driven, not
engine-driven, and repeating sixteen widths across five projects adds minutes
for no extra signal. Cross-browser behaviour is covered by the navigation,
gallery, lightbox, touch and accessibility specs, which run on all five.

**Never claim responsiveness without running these.**
