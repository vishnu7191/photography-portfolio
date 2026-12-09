# Image Optimization

How photography gets from a 25 MB camera file to something a phone can load in
a moment, without losing anything that matters.

Per-photograph results are in
[`IMAGE_OPTIMIZATION_REPORT.md`](./IMAGE_OPTIMIZATION_REPORT.md), regenerated
by the pipeline on every run.

---

## Headline figures

| Metric                                    | Value                                       |
| ----------------------------------------- | ------------------------------------------- |
| Photographs                               | 17 (16 portfolio + 1 photographer portrait) |
| Responsive variants generated             | 393                                         |
| Total master size                         | **253.97 MB**                               |
| Total optimized, every variant and format | **54.08 MB**                                |
| Largest AVIF per photograph, summed       | **4.01 MB**                                 |
| Reduction, master → largest AVIF          | **98.4%**                                   |
| Reduction, master → all variants          | **78.7%**                                   |
| Typical landing-page image payload        | **~300 KB across 13 requests**              |

A browser never downloads all 393 variants. `srcset` and `sizes` select exactly
one file per photograph per viewport, so the realistic payload is the last row,
not the third.

---

## Where photographs live

```
assets-source/originals/      master photographs — the archive
public/images/optimized/<id>/ generated web variants — what is deployed
src/data/generated/           the machine-written manifest
```

**Masters are never modified, never deleted and never deployed.** The optimizer
only ever reads from `assets-source/`. `tests/e2e/seo-performance.spec.ts`
asserts that no request for a master path is ever made.

Each photograph gets a folder named after its slug, derived from the original
filename: `0Y8A1174 copy.jpg` → `0y8a1174`. Slugs are stable, so re-running the
pipeline never orphans files, and duplicate slugs are reported and skipped.

---

## Running it

```bash
npm run images:optimize    # process anything new (idempotent)
npm run images:force       # re-encode everything, after a settings change
```

The script skips variants that already exist, so a normal run after adding one
photograph takes seconds.

---

## Compression settings

Defined in `scripts/image-optimization/config.mjs`.

| Format | Settings                                | Role                        |
| ------ | --------------------------------------- | --------------------------- |
| AVIF   | quality 58, effort 6, 4:4:4             | Primary delivery            |
| WebP   | quality 80, effort 6, smart subsample   | Fallback for older browsers |
| JPEG   | quality 84, mozjpeg, 4:4:4, progressive | Universal fallback          |

Resampling is Lanczos3, which holds fabric texture and hair detail better than
the default.

**Chroma subsampling is disabled (4:4:4).** Fashion photography carries
saturated fabric colour — reds, deep blues, gold hardware — and 4:2:0 visibly
degrades exactly those edges. The file-size cost is small; the quality cost of
the alternative is not.

---

## Responsive variants

Candidate widths: **320, 480, 640, 768, 960, 1280, 1600, 1920, 2560**.

- A variant is produced only when its width is **≤ the master's width**.
  Photographs are never upscaled.
- **Portrait work stops at 1920px.** A portrait is height-constrained on
  screen: a 1920px-wide portrait is already ~2880px tall, which covers 4K
  viewing. The 2560 tier is reserved for square, landscape and panoramic work.
- A master smaller than the first tier still gets one variant at its native
  width. `crop-4.jpg` (540×756) is the only such case here, and the report
  flags it.

### Size results

| Purpose                      | Tier       | Typical AVIF |
| ---------------------------- | ---------- | ------------ |
| Thumbnail / placeholder tier | 320px      | 6–20 KB      |
| Mobile gallery               | 480–640px  | 15–80 KB     |
| Desktop gallery              | 960–1600px | 60–250 KB    |
| Full-screen viewer           | 1920px     | 85–390 KB    |

All comfortably inside the targets set for the project. The heaviest frame,
`brown-bag-1` at 390 KB for 1600px, is a close leather-texture study where
nearly every pixel carries detail — exactly the case where quality should win
over an arbitrary limit.

---

## Colour, metadata and orientation

- EXIF orientation is applied, then discarded, so photographs are upright
  everywhere without relying on browser support
- **All metadata is stripped**, including GPS. No public variant can disclose
  where a photograph was taken.
- Everything is converted to **sRGB** for consistent colour across browsers

---

## Placeholders

Each photograph gets a 20px-wide WebP encoded as a base64 data URI in the
manifest — roughly 1 KB. It is the background of the image box while the real
file decodes, so a loading photograph is a soft impression of itself rather
than an empty grey rectangle.

It costs no request, which is why the landing hero also uses it as the source
for its blurred full-bleed field: behind 72px of blur, nothing larger would add
anything.

---

## The landing studio plates

`npm run hero` (`scripts/image-optimization/generate-hero-plate.mjs`) is a
separate pipeline from the gallery's. It reads the same master —
`assets-source/originals/Main landing image.jpg`, 5464 x 8192 — and **never a
previously generated plate.**

### Why a plate exists at all

The hero is the whole viewport. The master is 2:3. A 2:3 photograph cannot fill
a 16:9 viewport without either cropping away the figure's head and feet or
gaining background it was never shot with. The figure stays whole, so on
desktop the plate gains background.

### How the background is built

Two components, from two sources, because they need opposite treatment.

**Light** — measured from the master's own margins: the outer twelfth of each
side, sampled at 512 rows, left and right kept separate so the lateral falloff
survives, Gaussian-smoothed at sigma = 4.5% of the frame height. Extended past
the frame with a raised cosine (amplitude 0.30 horizontally, 0.22 vertically,
over half the canvas), which leaves the join at value 1 with zero gradient. The
lateral ramp is clamped, not extrapolated, past the frame.

A second copy of the same profile, smoothed at sigma = 42%, is crossfaded in
over the outer 10% of the canvas width, so the cyclorama's wall-to-floor curve
stays accurate beside the photograph and dissolves further out instead of
becoming a straight horizon the width of the plate.

**Ground shadow** — one wide, very soft ellipse centred under the figure's
feet: 10% deep, raised-cosine so it has no edge, radii 52% of the canvas width
and 20% of its height, and multiplied by how far outside the frame the pixel is
so it is exactly neutral at the join. Without it the extended floor is lit the
same from the frame edge to the far corner and the figure stands on nothing.

**Texture** — neutral grain, generated from a seeded xorshift, lightly blurred
to give it a correlation length, scaled to an amplitude **measured** from a
patch of the master's own backdrop resampled at the plate's scale. Nothing is
lifted from the photograph and nothing is tiled or mirrored; two textures that
do not quite agree is what reads as patchwork, and a mirror is a repeat however
it is dressed up. The grain also dithers the encoder, which is what keeps AVIF
from banding a large dark area.

The sharp frame is composited back on top with its outer tenth cross-faded,
entirely inside the frame's own pure-backdrop margin. The foot of the plate
fades to alpha so the studio floor hands over to the next section without a
line.

### The two plates

| Plate          | Canvas ratio | Photograph                                  | Served to |
| -------------- | ------------ | ------------------------------------------- | --------- |
| `landing-wide` | 16:9         | 94% of plate height, centred at 66% across  | >= 768px  |
| `landing-tall` | 0.59:1       | the whole master, at the plate's full width | < 768px   |

On a phone nothing is cropped and nothing is invented at the sides. The only
synthesised region is the strip of floor below the photograph, which the foot
fade largely removes.

### Encode settings and results

| Format | Settings                          |
| ------ | --------------------------------- |
| AVIF   | q72, effort 7, 4:4:4              |
| WebP   | q92, effort 6, no smart subsample |
| JPEG   | q92, mozjpeg, 4:4:4, progressive  |

These are deliberately far above the gallery's (AVIF q58 / WebP q80 / JPEG
q84). A large dark near-flat field is the hardest case there is for a lossy
encoder, and at q58 the 1920px plate came in at 20 KB with visible blocking in
the shadows.

| Variant             | Canvas      | Photograph region | AVIF     | WebP     | JPEG     |
| ------------------- | ----------- | ----------------- | -------- | -------- | -------- |
| `landing-wide-1280` | 1280 x 720  | 451 x 676         | 19.3 KB  | 34.6 KB  | 58.1 KB  |
| `landing-wide-1600` | 1600 x 900  | 564 x 846         | 27.6 KB  | 46.6 KB  | 85.0 KB  |
| `landing-wide-1920` | 1920 x 1080 | 677 x 1015        | 38.8 KB  | 70.6 KB  | 118.9 KB |
| `landing-wide-2560` | 2560 x 1440 | 903 x 1354        | 62.8 KB  | 119.8 KB | 203.2 KB |
| `landing-wide-3200` | 3200 x 1800 | 1129 x 1693       | 94.2 KB  | 173.1 KB | 319.2 KB |
| `landing-tall-480`  | 480 x 814   | 480 x 720         | 17.4 KB  | 26.6 KB  | 42.3 KB  |
| `landing-tall-640`  | 640 x 1085  | 640 x 960         | 27.3 KB  | 43.3 KB  | 69.1 KB  |
| `landing-tall-768`  | 768 x 1302  | 768 x 1151        | 37.0 KB  | 59.4 KB  | 94.9 KB  |
| `landing-tall-960`  | 960 x 1627  | 960 x 1439        | 54.2 KB  | 87.6 KB  | 141.2 KB |
| `landing-tall-1170` | 1170 x 1983 | 1170 x 1754       | 79.9 KB  | 130.2 KB | 205.4 KB |
| `landing-tall-1440` | 1440 x 2441 | 1440 x 2159       | 119.7 KB | 198.3 KB | 307.2 KB |

Nothing is ever upscaled: the generator skips any width whose photograph region
would exceed the master.

The tall ladder reaches 1440w and the wide ladder 3200w because the previous
caps (960w and 2560w) were being upscaled by the browser on high-density
phones and laptops — a 390px phone at DPR 3 asks for 1170w.

### Preload

`index.html` carries **two** preload links, not one, split by `media`:
`(max-width: 767px)` for the tall ladder and `(min-width: 768px)` for the wide
one. A preload carries a single srcset and cannot express a `<picture>`
decision; without the media conditions the scanner fetched the wide plate on a
phone while the component rendered the tall one and the visitor downloaded
both. **That breakpoint must stay in step with `CinematicHero`'s
`useMediaQuery(up('md'))`.**

## Delivery

`src/components/common/PhotoImage.tsx` is the only way a photograph is rendered.
It provides:

- `<picture>` with AVIF → WebP → JPEG sources
- `srcset` and `sizes` so the browser fetches exactly one correctly sized file
- explicit `width` and `height`, so the box is reserved before bytes arrive
- `loading="lazy"` by default; `eager` with `fetchpriority="high"` for the LCP
  photograph
- `decoding="async"` off the critical path
- the inline placeholder behind the image
- `object-fit: contain` by default, `cover` only on a box that already matches
  the photograph's ratio — which crops nothing

The `sizes` attribute must describe the **real rendered width**. A wrong
`sizes` is a silent performance bug: the browser will happily fetch a 1920px
file for a 320px slot.

### High-density displays

`srcset` with `w` descriptors lets the browser account for device pixel ratio
itself — a 2× phone at 390px CSS width picks the 768px variant without any
media query on our side.

### The viewer

PhotoSwipe renders one `<img>` per slide, and `srcset` candidates are not
format-negotiated the way `<picture>` sources are. So the best format the
browser actually supports is detected once per session, and only that srcset is
handed over; everything else falls back to JPEG.

---

## Quality verification

Encoder settings were chosen by comparing optimized output against the masters
at 100%, checking skin tones, fabric texture, hair detail, shadow gradation and
colour accuracy. Representative frames were inspected individually rather than
judged on file size alone.

What was specifically checked for and not found: compression artifacts around
hair, posterised shadow gradients, smoothed skin texture, colour shift in
saturated fabric, haloing from over-sharpening.

Nothing is sharpened, smoothed or colour-graded. The pipeline resizes and
encodes; it does not retouch.

### Known quality notes

- `crop-4.jpg` has a 540×756 master, so its largest variant is 540px. On a
  high-density display at full gallery width it is slightly soft. The fix is a
  higher-resolution master, not a pipeline change — upscaling would be worse.
- `crop-1.jpg` (1186×1660) is similarly limited to 1186px.
- `KC_profile.JPG.jpeg` has a grey border baked into the master. It is
  displayed at its natural ratio rather than cropped, so the border reads as a
  deliberate mount.

---

## Adding photographs

1. Copy the masters into `assets-source/originals/`. Any filename works.
2. `npm run images:optimize`
3. Add an entry to `src/data/photographs.ts` keyed by the generated slug —
   alt text, category, and optionally `featured`, `order`, `caption`.
4. Give it an `order`. The portfolio is one hand-ordered sequence, so this is
   the only thing that decides where the photograph lands; renumber its
   neighbours if it belongs in the middle.
5. `npm run build && npm run test:e2e`

A photograph with no curated entry still appears, using safe fallbacks, so
step 3 can never break the site — but alt text should always be written.

Nothing else needs to change. Column counts, row packing, the featured set
and the `sizes` attributes are all derived.

---

## Changing compression settings

Edit `scripts/image-optimization/config.mjs`, then:

```bash
npm run images:force
```

Compare the output against the masters at 100% before accepting the change, and
check the regenerated report for size regressions. Do not tune by file size
alone — the whole point of this site is how the photographs look.
