# Design System

Every value here is defined once, in `src/theme/tokens.ts`, and mirrored as a
CSS custom property in `src/styles/global.css`. The MUI theme
(`src/theme/theme.ts`) derives from the same tokens. Nothing in a component
should be a raw hex value or a hard-coded pixel font size.

---

## Colour tokens

| Token               | Hex       | CSS variable      | Used for                                |
| ------------------- | --------- | ----------------- | --------------------------------------- |
| `palette.black`     | `#111111` | `--kc-black`      | Primary ink, headings, body text        |
| `palette.ivory`     | `#F8F6F1` | `--kc-ivory`      | The dominant page background            |
| `palette.white`     | `#FFFFFF` | `--kc-white`      | Secondary surface for lifted sections   |
| `palette.gold`      | `#B69B78` | `--kc-gold`       | Accent: hairlines, active states, focus |
| `palette.grey`      | `#777777` | `--kc-grey`       | Tertiary text where contrast allows     |
| `palette.darkGrey`  | `#666666` | `--kc-dark-grey`  | Secondary text (5.74:1 on ivory)        |
| `palette.deepBlack` | `#0C0C0C` | `--kc-deep-black` | Cinematic sections, viewer backdrop     |
| `palette.warmGrey`  | `#E5E0D8` | `--kc-warm-grey`  | Hairline borders and dividers           |

### Dark surfaces

Deep-black sections carry their own derived set, so contrast is handled once
rather than guessed at each use:

| Token                       | Value                       | CSS variable               |
| --------------------------- | --------------------------- | -------------------------- |
| `darkSurface.text`          | `#F8F6F1`                   | `--kc-dark-text`           |
| `darkSurface.textSecondary` | `rgba(248, 246, 241, 0.62)` | `--kc-dark-text-secondary` |
| `darkSurface.border`        | `rgba(248, 246, 241, 0.14)` | `--kc-dark-border`         |

Any element on a dark field should sit inside a container carrying the
`kc-on-dark` class.

### Usage rules

- **Ivory and black dominate.** They carry the whole site.
- **Gold is decorative only** — a 1px rule, an active underline, a focus ring,
  a small label accent. Never a fill, never a large area, never body text.
- **No other colours.** The only colour in the palette beyond these eight comes
  from the photographs themselves, which is the point.
- Secondary text on ivory uses `--kc-dark-grey` (`#666666`), not `#777777`,
  because the latter falls below 4.5:1 at body size.

---

## Typography

| Role                               | Family             | Weight  |
| ---------------------------------- | ------------------ | ------- |
| Headings, display, numerals        | Cormorant Garamond | 300–400 |
| Body, navigation, labels, captions | Manrope            | 300–600 |

Both are self-hosted variable WOFF2 files, latin subset only, in
`src/assets/fonts/` — 37 KB and 25 KB. A single file covers every weight.
`font-display: swap` means text never blocks on a font download.

### Responsive scale

Every size is a `clamp()` interpolating between a mobile and a desktop value
across roughly 360px–1600px. Defined in `tokens.ts` → `typeScale`.

| Token               | Mobile | Desktop |
| ------------------- | ------ | ------- |
| `display`           | 36px   | 96px    |
| `h1`                | 32px   | 64px    |
| `h2`                | 28px   | 48px    |
| `h3`                | 22px   | 36px    |
| `h4`                | 18px   | 24px    |
| `bodyLarge`         | 16px   | 19px    |
| `body`              | 14px   | 16px    |
| `nav`               | 12px   | 13px    |
| `label` / `caption` | 11px   | 12px    |

### Letter spacing

| Token     | Value     | Used for               |
| --------- | --------- | ---------------------- |
| `display` | `-0.01em` | Large display headings |
| `heading` | `0.005em` | h1–h4                  |
| `wide`    | `0.14em`  | Navigation, buttons    |
| `wider`   | `0.22em`  | Editorial labels       |
| `widest`  | `0.34em`  | The footer brand line  |

Headings are light (300) with generous size; labels are medium (500), uppercase
and widely tracked. Nothing is thinner than 300 — hairline weights fail at body
sizes.

### Custom MUI variants

`display`, `nav` and `label` are registered as Typography variants and
augmented into MUI's types, so `typography: 'label'` works in any `sx`.

---

## Spacing scale

An 8px base, extended with fluid section rhythm.

| Token          | Value                                    | CSS variable         |
| -------------- | ---------------------------------------- | -------------------- |
| `xxs` … `xxl`  | 4, 8, 12, 16, 24, 32, 48px               | —                    |
| `gutter`       | `clamp(1rem, 0.4rem + 2.6vw, 3.5rem)`    | `--kc-gutter`        |
| `section`      | `clamp(4rem, 2.5rem + 6.5vw, 9rem)`      | `--kc-section`       |
| `sectionTight` | `clamp(2.5rem, 1.7rem + 3.5vw, 5rem)`    | `--kc-section-tight` |
| `galleryGap`   | `clamp(0.5rem, 0.2rem + 1.3vw, 1.75rem)` | `--kc-gallery-gap`   |

### One content width

Every page container and the header bar share a single width, so navigation
and content always line up:

```
--kc-content-max   1280px                    the shared content width
--kc-max-width     var(--kc-content-max)     what page containers use
--kc-header-inset  1rem                      how far the bar floats in
```

Readable text columns stay narrower than this — about `640px` — regardless.

### Header clearance

The header is `position: fixed` and occupies no layout space, so pages must
reserve room for it:

```
--kc-header-height      52px mobile / 60px desktop   (the bar itself)
--kc-header-clearance   safe-top + 5.5rem / 7rem     (what a page must clear)
```

Every page that does not open on the hero starts with
`pt: 'calc(var(--kc-header-clearance) + 1.5rem)'`.

---

## Borders and surfaces

This design uses **hairlines, not elevation**. All 25 MUI shadow levels are
`none`.

| Token                 | Value                              |
| --------------------- | ---------------------------------- |
| `border.hairline`     | `1px solid #E5E0D8`                |
| `border.hairlineInk`  | `1px solid #111111`                |
| `border.hairlineGold` | `1px solid #B69B78`                |
| `border.hairlineDark` | `1px solid rgba(248,246,241,0.14)` |

---

## Image styling

- **Border radius is always 0.** Photographs are never rounded.
- No borders, frames, shadows or captions-in-boxes around a photograph.
- The wrapper owns the aspect ratio; the image fills it absolutely. The box is
  reserved before any bytes arrive, so there is no layout shift.
- An inline ~1 KB placeholder sits behind each photograph while it decodes.
- Hover on a pointer-fine device scales the image by 1.025 inside an
  `overflow: hidden` frame. Never on touch, never under reduced motion.

### Sizing photographs

Size from viewport **height**, not width. `cappedWidth(ratio, budget, maxPx)`
in `src/components/gallery/layout.ts` converts a height budget into a width
cap, because `height = width ÷ ratio`.

Grid items with `justify-self` shrink-wrap their contents, so apply the result
as an explicit `width` with `maxWidth: '100%'` — a percentage width inside a
shrink-wrapped track collapses to the image's intrinsic size.

---

## Buttons and controls

- Square corners (`borderRadius: 0`); only the floating header pill and the
  carousel arrows are round, and they are deliberate exceptions
- Minimum 44px touch target
- Ripples disabled globally — the ripple is the loudest Material tell
- `:active` presses to `scale(0.985)` over 150ms
- Outlined buttons invert to black-on-ivory on hover
- Text links shift to gold on hover

### Focus

One treatment everywhere: **2px solid gold at 3px offset.**

`MuiButtonBase` restates it in the theme because MUI's own `outline: 0` is
injected by Emotion after the global stylesheet and wins on source order —
without the override, every MUI-based control has no visible focus at all.

---

## The brand mark

`src/assets/branding/KCLogo.tsx` — an interlocking monogram, not two letters
standing side by side.

- A high-contrast serif **K** sits slightly above and to the left
- A matching **C** sits slightly below and to the right and passes _behind_ the
  K's leg, so the pair reads as one shape
- The K carries the page's ink: ivory (`--kc-dark-text`) on dark, black on
  ivory. **The C is always muted gold.** Two colours, both from the palette,
  and the C is the constant the ink is read against
- Sizes: 52px desktop, 44px tablet, 38px phone; 42 / 38 / 34 once the header
  has condensed. 46px in the footer, 38px in the mobile menu
- Clicking it goes home. Hover lifts it 4%; press drops it 5%
- Outlined paths, not `<text>`. Cormorant Garamond is the model for the
  letterforms, but a webfont arrives after first paint and a logo that changes
  shape as it loads is not a logo

`KCMonogram.tsx` — the older flat mark — remains the favicon and touch-icon
geometry, where it has to survive 16px in a single colour.

---

## Navigation styling

Two states, and the design is the transition between them.

**At the top of a page there is no header surface at all.** No bar, no rule, no
dot, no container, no border — just the navigation and the centred mark set
directly on whatever is behind them. On the landing page that is the
photograph, and the hero stays one uninterrupted image.

**Once the visitor scrolls**, the same three cells gather into a compact
floating capsule:

| Property        | Value                                                         |
| --------------- | ------------------------------------------------------------- |
| Fill            | `--kc-ivory` at 78–80%                                        |
| Blur            | `saturate(140%) blur(18px)`                                   |
| Edge            | 1px `--kc-white` at 55%                                       |
| Glass highlight | `0 1px 0 0 white/70% inset` — the top edge catching the light |
| Lift            | `0 10px 30px rgba(17,17,17,0.09)`                             |
| Radius          | `'999px'` — written **with units**, see below                 |
| Height          | 72 → 58 (lg), 64 → 54 (md), 58 → 50 (xs)                      |

- Hands over at 72% of the viewport height on the landing page, 48px elsewhere
- Desktop: Work and About left, the mark centred, Contact and Instagram right.
  Mobile: mark centred, hamburger right, the same capsule
- Links are Manrope 500 at `0.17em`, with a gold underline that grows from the
  left on hover and stays drawn while the route is active — `transform: scaleX`
  only, never layout
- Returning to the top dissolves all of it

Three things this depends on:

- **The header is `position: fixed`.** Height, width and radius all change
  between the two states and not one pixel of page content moves.
- **`backdrop-filter` is not universal.** Without it a translucent capsule is
  simply a see-through one and the type goes onto whatever is passing
  underneath, so the `@supports` fallback drops the translucency and goes
  opaque rather than going unreadable.
- **Blur past about 20px stops looking like glass** and starts looking like
  frosting. 18px with a little saturation is where it still reads as a surface
  with a scene behind it.

A unitless `borderRadius` in `sx` is multiplied by `theme.shape.borderRadius`,
which this system sets to 0 so photographs are never rounded. The capsule's
radius must therefore be written as the string `'999px'` or it comes out
square.

At the top the navigation lines up with the page's own content column; as the
capsule forms it pulls in by `--kc-header-inset` on each side, which is what
makes it read as a separate object floating over the page rather than as the
page's top edge.

Pages that do not open on the hero reserve space for it with
`pt: 'calc(var(--kc-header-clearance) + 1.5rem)'`.

### The portfolio page has no filters

`/work` is titled **Fashion & Portrait** and runs the whole library as one
justified sequence under a single `<h1>`. There is no category filter row and
no division into sections.

A scrolling filter row existed here and was removed deliberately. It put a
block of navigation above the first photograph, which is the opposite of what
this site is for: the work is the page, and a visitor arriving at the
portfolio should meet a photograph, not a set of controls. Categories are
still carried in the data, for the structured data, but nothing on the site
reads them.

If filtering is ever wanted again, it belongs below the first row of work, not
above it.

---

## Light and dark sections

The page alternates deliberately:

| Section       | Surface                                      |
| ------------- | -------------------------------------------- |
| Hero          | The studio plate — one continuous photograph |
| Sliding strip | Deep black                                   |
| Footer        | Deep black                                   |

The landing page is three surfaces now, and two of them are the same black.
An ivory portrait triptych and a white "Selected work" carousel used to sit
between the strip and the footer; both were removed on request. What is left
is an invitation rather than a second gallery — one photograph at full height,
a moving glimpse of the sequence, and the hero's own link into the portfolio.
Anything that wants to show more work belongs on the portfolio page, where the
whole library is laid out in order.

---

## The landing composition

### The studio plate — how background and photograph become one image

The master is a 5464 × 8192 portrait: a figure on a stool in a dark studio, one
key light, a real cyclorama curving from wall to floor. The hero is the whole
viewport. A 2:3 photograph cannot fill a 16:9 viewport without either losing the
figure's head and feet to the crop or gaining background it was never shot
with. **The figure stays whole, so the desktop plate gains background.**

Two earlier attempts are recorded here because both look reasonable and both
are wrong.

**Edge replication** (Sharp's `extendWith: 'copy'`) repeats the frame's outer
column outward. A column of a photograph carries vertical structure — the
backdrop's own soft light banding — and repeating it sideways turns that
structure into long horizontal streaks the width of the plate.

**Synthesis from a 2 × 20 sample** of the frame's margins fixed the streaks and
introduced three faults of its own:

- twenty rows stretched over 1080px is a 54px step per sample. Cubic
  interpolation turns steps into ramps, and a dark near-flat field full of wide
  ramps reads as horizontal banding. The dead-straight horizon across the plate
  was the wall-to-floor curve collapsed into one of those steps.
- two columns can only produce a left-to-right ramp, so the field had no
  vignette while the photograph sitting on it did. That mismatch drew a visible
  rectangle around the photograph — the brighter patch behind the figure.
- the field had no grain. The photograph has grain. Real texture beside none is
  the most reliable way there is to make a composite look composited, and no
  amount of feathering hides it.

#### What is built now

The two things a studio backdrop is made of are separated and rebuilt from
different sources, because they need opposite treatment.

**Light is low-frequency.** It must be smooth, continuous, and must agree
exactly with the photograph at the join. It is measured from the master's own
margins — the outer twelfth on each side, 512 rows, Gaussian-smoothed, **left
and right kept separate** so the lateral falloff survives — and extended
outward with a raised cosine, which leaves the boundary at value 1 with zero
gradient. There is no step at the join, so nothing has to be smeared to hide
one. Past the frame the lateral ramp is **clamped, not extrapolated**; letting
it run on pulled the far corners towards colours the room never had.

A second, far flatter copy of the same profile is crossfaded in as you move
away from the photograph, over 10% of the canvas width. The measured profile
carries the cyclorama's wall-to-floor curve, which is correct right beside the
photograph and wrong a long way from it: held at full strength across 2560px it
draws one straight horizon the width of the plate. The crossfade dissolves that
horizon within a tenth of the width, which is what turns the surround into the
even charcoal studio the reference calls for rather than a wide field with the
photograph's own floor line stretched across it.

**Depth is put back deliberately.** A field built from a vertical profile and a
corner falloff has no idea the figure is there, so the extended floor would be
lit identically from the frame edge to the far corner and the figure would be
standing on nothing. One wide, very soft ellipse under its feet — 10% deep,
raised-cosine so it has no edge of its own, and gated by distance outside the
frame so it is exactly neutral at the join — restores the pool of shadow the
photograph already contains and carries it outward.

**Texture is high-frequency, and the surround gets none of the photograph's.**
Lifting a real strip of backdrop and tiling it was tried, mirrored so it could
not seam, and it is still wrong: two textures that do not quite agree is
exactly what reads as patchwork, and a mirror is a repeat whatever is done to
hide it. The surround gets neutral grain instead — isotropic, identical
everywhere, seeded so a rebuild is reproducible, at the amplitude **measured
from the photograph's own backdrop at the plate's own scale**. There is nothing
in it that can form a patch, an echo or an edge, and it is still enough to
dither the encoder, which is what stops AVIF banding a large dark area.

    plate = measured light field + neutral grain at the measured amplitude

The sharp frame then goes back on top with its outer tenth cross-faded. With
the field built to agree with the photograph at the join this is no longer
hiding a step — it is smoothing out per-pixel disagreement of a value or two,
inside the frame's own pure-backdrop margin, so it is backdrop fading into
backdrop and never touches the figure.

The foot of the plate fades to transparency, so the studio floor hands over to
the next section without a line across it.

#### One approach that was tried and rolled back

A fourth version replaced the generated surround entirely: the studio drawn as
CSS gradients across the whole hero, with the photograph laid into it. It was
**reverted at the client's request** and should not be rebuilt without being
asked.

Two findings from it are worth keeping, because they explain the earlier
failures and rule out an obvious-looking fix:

- The backdrop is a **two-dimensional pool of light**, not a gradient in one
  direction. Measured off the master: `#38353b` at its brightest (about 30%
  across, 37% down), `#29282e` in the left mid-field, `#0f0f12` on the right,
  `#111111` into the corners, with a second bright pool on the floor. Every
  model that assumed tone varies with height alone had to put that difference
  somewhere, and that is what each artefact was.
- **Cutting the figure out is not available.** Black hair, black leather, a
  black bag and a thin black stool against a dark grey backdrop put subject and
  background at the same luminance, so no colour threshold separates them — a
  matte built this way either shreds the figure or keeps the backdrop as cloud.
  Sharp has no segmentation, and an ML matting model is a dependency this
  project does not want.

#### The two plates

| Plate          | Ratio | Photograph                                      | Serves |
| -------------- | ----- | ----------------------------------------------- | ------ |
| `landing-wide` | 16:9  | 94% of plate height, at 66% across              | ≥768px |
| `landing-tall` | 0.59  | the **whole master**, at the plate's full width | <768px |

The tall plate is the point: on a phone nothing is cropped and nothing is
invented at the sides. The only synthesised region is a strip of floor below
the photograph — both the easiest part of a cyclorama to continue and the part
the foot fade removes anyway. **A phone sees the original photograph.**

#### Encoding

The hero is encoded well above the gallery's settings. It is one image, it is
the largest thing on the page, it is the first thing anyone sees, and it is a
dark near-flat field, which is the hardest case there is for a lossy encoder.
The gallery's AVIF q58 put visible blocking into the shadows of a 1920px plate
and brought it in at 20 KB; that is not a trade-off worth having on the one
image the site is judged by.

| Format | Settings                          |
| ------ | --------------------------------- |
| AVIF   | q72, effort 7, 4:4:4              |
| WebP   | q92, effort 6, no smart subsample |
| JPEG   | q92, mozjpeg, 4:4:4, progressive  |

Delivered AVIF, all generated from the 5464 × 8192 master:

| Width | `landing-wide` | Width | `landing-tall` |
| ----- | -------------- | ----- | -------------- |
| 1280  | 19.3 KB        | 480   | 17.4 KB        |
| 1600  | 27.3 KB        | 640   | 27.3 KB        |
| 1920  | 38.8 KB        | 768   | 37.0 KB        |
| 2560  | 62.8 KB        | 960   | 54.2 KB        |
| 3200  | 94.2 KB        | 1170  | 79.9 KB        |
|       |                | 1440  | 119.7 KB       |

The tall ladder reaches 1440w because a 390px phone at DPR 3 asks for 1170 —
capping at 960 was quietly upscaling the hero on every recent phone.

`object-position` is set to where the figure actually stands, so when a
viewport crops the plate it only ever takes backdrop.

Run `npm run hero` after changing the landing photograph. It always reads
`assets-source/originals/`, never a previously generated plate.

### The hero

The whole viewport is that one image. Over it sit three things and nothing
else: a small `Fashion · Editorial · Portrait` label, the brand name as
secondary branding, and one `Explore Fashion & Portrait` link. All three live
in the dark corners at the foot of the screen.

- **Nothing is laid over the model.** The scrim is confined to the top and
  bottom bands, where the studio is already near-black, and is fully
  transparent across the middle two thirds.
- **The type is the three disciplines and the name, and nothing else.** A
  slogan — "Beyond the Frame." — led the hero until it was removed on
  request. `Fashion · Editorial · Portrait` is the `h1` now, set at display
  size in Cormorant, and `KALYAN CHAKARAVARTHI` signs the foot of the plate.
  - The headline is **two-tone**: `Editorial` in gold between two ivory
    words, separators stepped down to the secondary tone. One accent, in the
    middle, so the lockup has a centre instead of reading as a flat list —
    and so the gold stays punctuation rather than a colour scheme. The tones
    live in the `HEADLINE` array in `CinematicHero.tsx`, one per discipline.
    Gold on the plate measures 7.4:1, well clear of AA at any size.
  - **The name is a lockup, not a second headline.** Manrope 500 at
    `clamp(0.85rem, 0.72rem + 0.42vw, 1.25rem)` with `0.3em` tracking —
    13.6px on a phone, 20px at 1920. Display size was tried first and was
    too much: 46px of Cormorant competed with the headline above it for the
    same eye, and two display lines on one photograph is one too many. The
    body face is also the correct one by the type rules, since this is not a
    heading, and it is simply clearer at 20px than a widely tracked serif.
  - **Both lines hold one line at every width**, 320 to 2560 and at 200%
    zoom. The headline measures about 11.3em, so
    `clamp(1.5rem, 1.05rem + 2.1vw, 3.4rem)` keeps roughly 615px of type
    against the ~700px of dark backdrop to the model's left on a 1920 screen,
    and still fits the 288px a 320px phone has between its gutters.
  - Each discipline holds its separator in a `nowrap` span with an ordinary
    space between the groups. Without that space there is no break
    opportunity at all, and the line runs straight under the hero's
    `overflow: hidden` — which is exactly how it clipped on a phone the first
    time it was built. With it, zoom and narrow screens wrap instead of
    clipping, and a middot can never open a line.
  - Neither is a heading beyond the `h1`. The disciplines are the page's one
    `h1`; the name is a `div`, because the brand is already announced by the
    header and the document title.
- The photograph is sized by the plate, not by CSS, so the complete figure —
  head, outfit and shoes — is in frame at every width.
- As the hero leaves, it drifts gently and dims; the studio recedes rather
  than scrolls.

### The portrait triptych — removed

**This section is no longer on the site.** It was removed on request, along
with the `compositionIds` export that fed it. The account below is kept
because the reasoning cost something to arrive at, and because anything that
arranges several photographs side by side on this site will meet the same
problems. `CompositionFrame`, the component it used, went with the section;
`cappedWidth()` in `layout.ts`, which did the sizing, is still the rule.

Three portraits stood side by side on one ground line,
the tallest in the middle, with a small opposing scroll-linked float.

- Three auto-sized tracks, centred, so the group reads as one composition
- Each frame is height-capped with `cappedWidth()`, so all three stay whole on
  screen and hold a consistent scale relationship
- **The bottoms align.** This is the whole arrangement. The differing heights
  do the composing, and because the centre frame is the tallest it rises above
  its neighbours without being offset
- The three carry no caption, no title and no section name. They open the
  full-screen viewer, so the group reads as photographs rather than as an
  index of anything
- On mobile it flattens into a plain vertical stack

An earlier version staggered all three tops by different amounts and pulled
the right-hand frame 16% across its neighbour. It was replaced because the
staggered tops shared no edge anywhere, so the group read as a descending
staircase rather than as a composition — nothing lined up, so nothing looked
placed — and the overlap landed on the centre figure instead of on empty
backdrop, which made the frame in front look dropped rather than arranged.
The scroll float was reduced from 40px to 16px at the same time: a swing that
large broke the ground line on every scroll, which is the one thing holding
the group together.

The three ids were chosen by hand in `compositionIds` and neither of the two
things that made the arrangement work can be computed. The centre photograph
has to be full-length, because it is the tallest frame and anything tightly
cropped looks enlarged rather than closer. And all three want the same quality
of light, because they stand side by side against ivory, where a single
strongly coloured backdrop pulls the eye straight out of the group.

---

## Loading states

One component, `GlassSkeleton`, is the site's only loading surface, and it
wears the navigation capsule's material: a translucent panel, `saturate(140%)
blur(18px)`, a brighter hairline along the upper edge where a pane would catch
the light, and an `@supports` fallback that goes opaque where
`backdrop-filter` is unavailable. A loading state that invented its own grey
would read as a different product.

A single slow, low-contrast band of light travels across each block. That is
the only thing that moves, it is `transform` only, and it is gone the moment
the content arrives — a sheen still running over a photograph that has loaded
is exactly the motion-without-purpose this system forbids. Under
`prefers-reduced-motion` the band does not run at all; the block holds its
space and sits still.

It appears in two places:

| Where          | Standing in for                             |
| -------------- | ------------------------------------------- |
| `PageFallback` | a lazily loaded route chunk                 |
| `PhotoImage`   | a photograph that has not finished decoding |

`PageFallback` draws the shape every routed page shares — header clearance,
eyebrow label, title, then one row of work — rather than a literal preview of
the page that is coming. Guessing the exact row packing would be wrong more
often than right, and a skeleton that rearranges itself on arrival is worse
than one that simply holds the space.

Blocks are `aria-hidden`; the container carries `aria-busy`. A screen reader
hears "loading" once, not forty times.

---

## Focus

A single treatment: a 2px gold outline at 3px offset, declared once in
`global.css` and restated on `MuiButtonBase` in the theme, because Emotion
injects its rules after the global stylesheet and MUI's own `outline: 0` would
otherwise win on source order.

It is shown to people navigating by keyboard and not to people clicking.
`:focus-visible` gets this right on its own for focus the browser moves, but
not for focus moved by script — and this site moves focus by script twice:
`suppressFocusScroll` cancels the default mousedown so a click cannot scroll
the gallery under the pointer and then focuses the control itself, and the
viewer returns focus to the photograph that opened it. Script focus has no
pointer to attribute itself to, so `:focus-visible` matched and a gold
rectangle was drawn around a photograph the instant it was clicked, and again
when the viewer closed.

`useInputModality` records the live modality as `data-kc-input` on `<html>`,
and the stylesheet suppresses the outline for `pointer` only. Any navigation
key — Tab, Escape, Enter, Space, the arrows — switches it back, so the ring
returns the moment anyone touches the keyboard. Touch counts as pointer.

---

## What this design system does not do

No cards with text under every image. No rounded photographs. No box shadows.
No decorative gradients. No glassmorphism. No colour beyond the eight tokens.
No continuous ambient motion. No marketing hero. No empty space without a
reason for it.
