/**
 * The site's single loading surface: the navigation capsule's material,
 * applied to a block that is standing in for content.
 *
 * The header capsule is the one piece of "glass" in this design — translucent,
 * blurred, with a brighter hairline along its upper edge where a pane would
 * catch the light. A loading state that invented its own grey would read as a
 * different product; this reuses the same four ingredients so a skeleton looks
 * like the site holding its breath rather than a placeholder library.
 *
 * The sheen is the only thing that moves. It is a slow, low-contrast band
 * travelling once across the block and repeating — "liquid" in the sense the
 * capsule is: light moving over a surface, not a bar filling up.
 *
 * Constraints this respects:
 *
 *   - `backdrop-filter` is not universal. Without it a translucent panel is
 *     just a see-through one, so the `@supports` fallback goes opaque.
 *   - under `prefers-reduced-motion` the sheen does not run at all. The block
 *     is still visible, still reserves the right space, and still says
 *     "loading" to assistive technology — it simply sits still.
 *   - only `transform` is animated, so a page full of skeletons costs one
 *     compositor layer each and never triggers layout.
 *   - nothing here announces itself. The container that owns the skeletons
 *     carries `aria-busy`, and the blocks are `aria-hidden`: a screen reader
 *     should hear "loading" once, not forty times.
 */

import { Box, type SxProps, type Theme } from '@mui/material';
import { keyframes } from '@mui/material/styles';

/**
 * One pass of light across the block. 140% so the band is fully clear of the
 * right-hand edge before it restarts on the left.
 */
const sheen = keyframes`
  from { transform: translate3d(-140%, 0, 0); }
  to   { transform: translate3d(140%, 0, 0); }
`;

export interface GlassSkeletonProps {
  /** CSS width. Defaults to filling the parent. */
  width?: string | number;
  /** CSS height. Give one, or an `aspectRatio`, so the block reserves space. */
  height?: string | number;
  /** Reserve space by ratio instead of a fixed height — e.g. a photograph. */
  aspectRatio?: string | number;
  /** Pill shape for things that stand in for a line of type. */
  rounded?: boolean;
  /**
   * Seconds before this block's sheen starts. Staggering a row stops a grid
   * of skeletons from pulsing in unison, which reads as a strobe.
   */
  delay?: number;
  /** For skeletons on the deep-black field rather than on ivory. */
  onDark?: boolean;
  sx?: SxProps<Theme>;
}

export function GlassSkeleton({
  width = '100%',
  height,
  aspectRatio,
  rounded = false,
  delay = 0,
  onDark = false,
  sx,
}: GlassSkeletonProps) {
  const base = onDark
    ? 'color-mix(in srgb, var(--kc-white) 7%, transparent)'
    : 'color-mix(in srgb, var(--kc-warm-grey) 55%, transparent)';
  const opaque = onDark ? '#1a1a1a' : 'var(--kc-warm-grey)';
  const edge = onDark
    ? 'color-mix(in srgb, var(--kc-white) 12%, transparent)'
    : 'color-mix(in srgb, var(--kc-white) 65%, transparent)';
  const light = onDark
    ? 'color-mix(in srgb, var(--kc-white) 9%, transparent)'
    : 'color-mix(in srgb, var(--kc-white) 78%, transparent)';

  return (
    <Box
      aria-hidden="true"
      sx={[
        {
          position: 'relative',
          overflow: 'hidden',
          width,
          ...(height !== undefined ? { height } : null),
          ...(aspectRatio !== undefined ? { aspectRatio } : null),
          // Photographs are never rounded here either; `rounded` is only for
          // the blocks standing in for a line of text.
          borderRadius: rounded ? '999px' : 0,
          backgroundColor: base,
          border: '1px solid transparent',
          borderTopColor: edge,
          backdropFilter: 'saturate(140%) blur(18px)',
          WebkitBackdropFilter: 'saturate(140%) blur(18px)',

          '@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))': {
            backgroundColor: opaque,
          },

          // The travelling band of light.
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(100deg, transparent 20%, ${light} 50%, transparent 80%)`,
            animation: `${sheen} 1.9s cubic-bezier(0.45, 0, 0.3, 1) ${delay}s infinite`,
            willChange: 'transform',
          },

          '@media (prefers-reduced-motion: reduce)': {
            '&::after': { animation: 'none', opacity: 0.45, transform: 'none' },
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}

export default GlassSkeleton;
