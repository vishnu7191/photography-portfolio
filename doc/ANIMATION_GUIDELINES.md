# Animation Guidelines

Motion on this site exists to make photographs feel considered. It is never
the point of a page, and it never delays one.

Every variant lives in `src/components/animations/variants.ts`; every duration
and easing comes from `src/theme/tokens.ts`. Nothing is defined inline.

---

## Principles

1. **A photograph is never waiting on an animation.** The hero loads eagerly at
   high priority and animates only its own opacity and scale. Nothing gates it.
2. **Transform and opacity only.** No animation may change width, height,
   margin, padding or position in a way that triggers layout.
3. **Restraint.** Scale changes stay within 3%. Travel stays under 40px. There
   are no bounces, ripples, flips or spins.
4. **Motion responds; it does not perform.** Scroll-linked drift follows the
   visitor. The one continuous animation — the sliding strip — pauses the
   moment a pointer or focus enters it.
5. **Reduced motion is a real mode, not a downgrade.** Under it the site is
   static, complete and fully usable, with every photograph visible.

---

## Motion tokens

| Interaction           | Duration  | Token                                     |
| --------------------- | --------- | ----------------------------------------- |
| Button press          | 150ms     | `duration.press`                          |
| Hover transition      | 250ms     | `duration.hover`                          |
| Navigation transition | 300ms     | `duration.nav`                            |
| Image reveal          | 520ms     | `duration.reveal`                         |
| Page transition       | 380ms     | `duration.page`                           |
| Lightbox transition   | 320ms     | `duration.lightbox`                       |
| Hover image scale     | 620–700ms | inline, intentionally slower than a hover |
| Carousel slide settle | 520ms     | inline                                    |

`durationS` exposes the same values in seconds for Motion.

### Easing

| Token             | Curve                               | Used for                        |
| ----------------- | ----------------------------------- | ------------------------------- |
| `easing.standard` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | Hovers, navigation, the default |
| `easing.entrance` | `cubic-bezier(0.16, 1, 0.3, 1)`     | Reveals and page entrances      |
| `easing.exit`     | `cubic-bezier(0.4, 0, 1, 1)`        | Exits                           |

Mirrored as `--kc-ease`, `--kc-ease-entrance` for CSS.

---

## Variants

| Variant                            | Motion                                      |
| ---------------------------------- | ------------------------------------------- |
| `revealUp`                         | opacity 0→1, y 28→0                         |
| `revealFade`                       | opacity 0→1                                 |
| `revealImage`                      | opacity 0→1, scale 1.028→1                  |
| `staggerContainer(stagger, delay)` | orchestration only                          |
| `staggerItem`                      | opacity 0→1, y 18→0                         |
| `pageTransition`                   | in: opacity + y 10→0; out: opacity + y 0→-6 |
| `menuPanel`                        | opacity + y -2%→0                           |
| `menuList` / `menuItem`            | staggered 55ms                              |

`revealViewport` — `{ once: true, amount: 0.15, margin: '0px 0px -8% 0px' }` —
is shared, so every reveal on the site fires at the same point.

---

## Scroll effects

**Lenis** (`src/hooks/useSmoothScroll.ts`) is the only scroll engine, mounted
once in `RootLayout` so every route shares one instance.

- `lerp: 0.2`, with **no `duration` and no `easing`**. Lenis picks
  duration/easing whenever both are given and silently ignores `lerp`, so
  adding either back would quietly revert the feel.
- Wheel and touch deltas map 1:1 to distance; Lenis only interpolates between
  frames. This is not scroll hijacking. `wheelMultiplier` stays at 1.
- `syncTouch: false` — Lenis's touch smoothing fights iOS momentum and makes a
  photography site feel laggy. Native touch scrolling is better.
- Disabled entirely under reduced motion and on coarse pointers.

### Why lerp and not duration

The site ran `duration: 1.05` with `1.001 - 2^(-10t)` until this was changed.
That curve covers 88% of its distance in the first 30% of its time, and every
wheel tick restarted it, so continuous scrolling lunged and then crept to a
halt — direct at the start, sticky at the end, and never the same twice
because each new tick interrupted the last.

Lerp is a constant exponential approach to the target. Lenis damps at
`lerp × 60` per second against real frame time, so a 60Hz panel and a 120Hz
one behave identically. The page carries the same weight however long you
scroll and decelerates the same way every time, and that evenness is what
reads as expensive.

### Choosing the weight

The number to reason about is the time constant, `τ = 1 / (lerp × 60)`,
because it sets the two things a visitor actually feels: how far behind the
wheel the page runs while scrolling (`velocity × τ`), and how long it crawls
after the wheel stops.

| lerp | τ     | behind at 1500px/s | last 20px take |
| ---- | ----- | ------------------ | -------------- |
| 0.08 | 208ms | 312px              | 769ms          |
| 0.12 | 139ms | 208px              | 512ms          |
| 0.2  | 83ms  | 125px              | 307ms          |

`0.08` was shipped first and rejected on feel: a third of a screen of lag
while scrolling and three quarters of a second of creep afterwards reads as
the page being stuck, not as weight. Measured on the production build,
1440×900, a 600px flick:

| Elapsed | at lerp 0.08 | at lerp 0.2 |
| ------- | ------------ | ----------- |
| 100ms   | —            | 23%         |
| 200ms   | 35%          | 56%         |
| 400ms   | 75%          | 96%         |
| at rest | 1200ms       | 737ms       |

Frame times held at a median of 16.7ms with a worst frame of 16.8ms and no
frame over 20ms, measured during a sustained hard scroll of `/work` with all
26 photographs then on the page — so the glide is interpolation and not dropped
frames, and the stuck feeling was never jank.

Higher `lerp` is snappier and more ordinary; below about 0.15 it starts to
feel disconnected from the hand, which is worse than no smoothing at all.

Lenis keeps its own interpolated position. Anything that moves the document by
other means — a programmatic scroll, an overlay, a browser restore — must sync
it, or stopping Lenis snaps the page back to a stale value.
`setScrollLocked(locked, restoreTo?)` handles this in both directions.

### Scroll-linked drift

**Nothing on the site is scroll-linked any more.** The one place that was —
the homepage triptych, whose three photographs floated ±16px, ∓11px and ±9px
as the section passed through the viewport — went when that section was
removed on request. The rule it followed still stands for anything that
brings it back: enabled only on `lg` and above with reduced motion off, and
scroll-linked rather than ambient, so nothing moves while the page is still.

The hero keeps a scroll-linked drift of its own as it leaves, which is
described with the hero above.

These values were ±40px, ∓28px and ±22px until the triptych was rebuilt to
stand on a shared ground line. That line is what holds the three together, and
a 40px swing broke it on every scroll, so the group came loose exactly when it
was meant to read as one picture. The float is now small enough to be felt
rather than seen.

### The loading sheen

`GlassSkeleton` is the one place an animation repeats. A low-contrast band of
light travels across the block over 1.9s and restarts, and blocks in a row
carry staggered delays so a grid shimmers as a sequence rather than strobing
in unison.

This does not contradict "no continuous ambient motion". The sheen exists only
while something is loading, says so, and is unmounted the instant the content
arrives — a sheen still running over a photograph that has decoded would be
exactly the motion without purpose this document forbids. Under
`prefers-reduced-motion` it does not run at all: the block holds its space and
sits still at a fixed opacity.

Only `transform` is animated, so a screen full of skeletons costs one
compositor layer each and never triggers layout.

### The sliding strip

A single CSS `transform` animation on the compositor. The run of photographs is
rendered twice and translated by exactly half its width, so the loop is
seamless and there is no per-frame JavaScript.

- Pauses on `:hover` and `:focus-within`
- Under reduced motion it does not animate at all and becomes an ordinary
  horizontally scrollable strip
- The duplicate run is `aria-hidden` with `tabIndex={-1}`, so each photograph
  is reachable exactly once

### The peek carousel

No longer mounted: the homepage section that used it was removed on request,
and `PeekCarousel` is kept in the tree unused. What follows describes it as
built, for whenever something mounts it again.

Native CSS scroll-snapping, not a transform loop — touch momentum stays the
platform's own.

- Advances every 4.2s
- **Stops permanently** on pointer enter, pointer down, focus or wheel.
  Autoplay never resumes after a deliberate interaction.
- Does not autoplay at all under reduced motion
- Neighbours sit at 42% opacity and `scale(0.94)`; under reduced motion they
  are shown at full opacity with no transform

---

## The navigation's two states

The header has no surface at the top of a page and becomes a floating glass
capsule once the visitor scrolls. The transition is CSS, not Motion, because
every property involved is one `transition` can interpolate and none of them
affect layout — the header is `position: fixed`.

| Property                       | Duration                  |
| ------------------------------ | ------------------------- |
| height, max-width, padding     | `--kc-duration-nav` 300ms |
| background, border, box-shadow | `--kc-duration-nav` 300ms |
| the mark's width and height    | `--kc-duration-nav` 300ms |
| mark hover / press             | 250ms / 150ms             |

`backdrop-filter` is switched rather than interpolated: animating a blur radius
is expensive on every frame of a scroll, and the fill fading in carries the
change on its own.

Under `prefers-reduced-motion` the two states swap with no transition. The
capsule still appears — it is a legibility device, not decoration.

## The mobile menu overlay

A full-screen deep-black panel, not an MUI Drawer.

| Element           | Variant         | Behaviour                                 |
| ----------------- | --------------- | ----------------------------------------- |
| The panel         | `panelVariants` | opacity 0 -> 1 over 300ms, out over 220ms |
| The list          | `listVariants`  | `staggerChildren: 0.055`, delayed 0.1s    |
| Each link         | `itemVariants`  | opacity + `y: 20 -> 0` over 500ms         |
| The contact block | `itemVariants`  | the same, after the list                  |

Under reduced motion every variant is dropped and the panel simply appears.
Focus is trapped while it is open, Escape closes it, body scroll is locked
through `setScrollLocked()`, and focus returns to the toggle.

## Indicators that move only when the visitor does

The portfolio page's category filter row has been removed, and with it the
only piece of the site that carried its own scroll indicators. The rule it was
built around still stands, and applies to anything that replaces it:
**indicators move when the visitor moves something.** Nothing pulses, nothing
loops, nothing invites attention on its own, and a control that currently does
nothing is unmounted rather than faded out — faded out, it stays in the
accessibility tree.

## Hover effects

## Click and press feedback

- Buttons press to `scale(0.985)` over 150ms
- MUI ripples are disabled globally
- Photograph tiles show `cursor: zoom-in`

### Focus without scroll

MUI's `ButtonBase` moves focus on mouse down, and a bare `.focus()` lets the
browser scroll the element into view — so clicking a photograph near the edge
of the viewport slid the gallery, and with smooth scrolling on, that slide was
animated. `suppressFocusScroll` (`src/utils/focus.ts`) takes the focus first
with `preventScroll`, so the control is still focusable and keyboard users are
unaffected, but the page does not move under the pointer.

---

## Page transitions

`PageTransition` wraps each routed page: opacity and a 10px rise over 380ms.
Short enough that it never reads as waiting.

Scroll resets to the top instantly on a new route. An animated scroll on
navigation reads as a bug, not a flourish. Back and forward are left to the
browser's own restoration.

---

## Lightbox transitions

PhotoSwipe opens and closes with a 320ms fade on a deep-black field.

PhotoSwipe is inert for the length of that animation: `close()` returns early
until its opener reports open, and focus only moves into the dialog when the
animation ends. For a third of a second the viewer looked ready, ignored
Escape and the close button, and never told assistive technology a dialog had
opened.

Two corrections, in `src/features/lightbox/useLightbox.ts`:

1. Focus is claimed as soon as the root element exists.
2. Escape, the close button and the arrow keys are **recorded** during the
   animation and honoured the instant the viewer can act on them, capped at
   three queued steps so a held key cannot replay as a wild jump.

Nothing is silently swallowed, and the opening animation stays unhurried.

---

## Reduced motion

`MotionConfig reducedMotion="user"` in `App.tsx` makes every Motion animation
honour the OS preference without each component checking. CSS transitions each
carry their own `@media (prefers-reduced-motion: reduce)` block, and
`global.css` clamps all animation and transition durations to 0.01ms.

Under reduced motion: Lenis does not initialise, the marquee does not slide,
hover transforms are removed, and the scroll cue holds still.

Verified by `tests/e2e/accessibility.spec.ts` — including that every photograph
is fully opaque, never stuck mid-reveal.

---

## Low-powered devices

`useIsLowPoweredDevice()` reports four or fewer cores, or a coarse pointer on a
small viewport. Scroll-linked drift and backdrop blur are the first things to
drop; the marquee is pure compositor work and is cheap enough to keep.

---

## Adding an animation

1. Can the page do its job without it? If yes, consider not adding it.
2. Does it animate anything but `transform` and `opacity`? Then rework it.
3. Add the variant to `variants.ts`, using existing duration and easing tokens.
4. Add a `prefers-reduced-motion` path.
5. If it is a hover, gate it behind `(hover: hover) and (pointer: fine)`.
6. If it runs continuously, give it a pause on hover and focus.
7. Check it cannot delay a photograph from appearing.
