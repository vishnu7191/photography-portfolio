/**
 * Route-loading skeleton.
 *
 * Shown while a lazily loaded route chunk is in flight, on every screen.
 *
 * The height is not cosmetic. It reserves a full viewport so the footer starts
 * below the fold while the chunk loads; without it the footer renders high on
 * the page and then drops once the route mounts, which is a large and entirely
 * avoidable layout shift.
 *
 * What is drawn is the shape every routed page shares — header clearance, a
 * small label, a title, then work — in the navigation capsule's own glass. It
 * is deliberately not a literal preview of the page that is coming: guessing
 * the exact row packing would be wrong more often than right, and a skeleton
 * that rearranges itself on arrival is worse than one that simply holds the
 * space.
 *
 * Only `aria-busy` and one hidden "Loading" live region speak. Every block is
 * `aria-hidden`, so a screen reader hears the state once.
 */

import { Box } from '@mui/material';
import { GlassSkeleton } from './GlassSkeleton';

/**
 * Ratios for the stand-in photographs: a portrait-led row, because the
 * library is portrait-led. Each carries its own sheen delay so the row
 * shimmers as a sequence rather than flashing in unison.
 */
const ROW = [
  { ratio: '2 / 3', delay: 0 },
  { ratio: '2 / 3', delay: 0.12 },
  { ratio: '2 / 3', delay: 0.24 },
];

export function PageFallback() {
  return (
    // Still a <main id="main">, so the skip link always has a target.
    <Box
      component="main"
      id="main"
      tabIndex={-1}
      aria-live="polite"
      aria-busy="true"
      sx={{
        flex: 1,
        outline: 'none',
        minHeight: '100svh',
        backgroundColor: 'var(--kc-ivory)',
      }}
    >
      <Box className="kc-visually-hidden">Loading</Box>

      <Box
        sx={{
          maxWidth: 'var(--kc-max-width)',
          mx: 'auto',
          px: 'var(--kc-gutter)',
          pt: 'calc(var(--kc-header-clearance) + 1.5rem)',
          pb: 'var(--kc-section)',
        }}
      >
        {/* The eyebrow label and its hairline. */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <GlassSkeleton width={40} height={1} />
          <GlassSkeleton width={88} height={10} rounded delay={0.05} />
        </Box>

        {/* The page title. */}
        <Box sx={{ mt: 2, mb: { xs: 3.5, lg: 5 } }}>
          <GlassSkeleton
            width="min(520px, 70%)"
            height="clamp(2rem, 1.2rem + 3.2vw, 4rem)"
            delay={0.1}
          />
        </Box>

        {/* One justified row of work, sized from the viewport height exactly
            as the real gallery is, so the fallback and the page it becomes
            occupy the same band of the screen. */}
        <Box
          sx={{
            display: 'flex',
            gap: 'var(--kc-gallery-gap)',
            alignItems: 'flex-start',
          }}
        >
          {ROW.map((item, index) => (
            <GlassSkeleton
              key={index}
              aspectRatio={item.ratio}
              delay={item.delay}
              sx={{
                flex: '1 1 0',
                maxHeight: '62vh',
                // Past the first, the stand-ins drop away on narrow screens
                // for the same reason the gallery packs fewer columns there.
                display: index === 0 ? 'block' : { xs: 'none', md: 'block' },
              }}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export default PageFallback;
