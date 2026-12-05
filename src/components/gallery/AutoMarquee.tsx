/**
 * Continuously sliding photography strip.
 *
 * The run of photographs drifts steadily sideways and loops seamlessly — the
 * strip is rendered twice and translated by exactly half its width, so the
 * join is invisible and there is no jump at the wrap.
 *
 * Movement is a single CSS `transform` animation on the compositor: it never
 * touches layout, never reads scroll position, and costs nothing per frame.
 *
 * It pauses on hover and whenever anything inside takes keyboard focus, so it
 * can never slide a photograph out from under a pointer or a focus ring, and
 * it does not run at all under `prefers-reduced-motion` — where it becomes an
 * ordinary horizontally scrollable strip instead.
 */

import { useCallback, useMemo, useRef } from 'react';
import { Box, keyframes } from '@mui/material';
import type { Photograph } from '../../types/photography';
import { PhotoImage } from '../common/PhotoImage';
import { suppressFocusScroll } from '../../utils/focus';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

const slide = keyframes`
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(-50%, 0, 0); }
`;

export interface AutoMarqueeProps {
  photographs: readonly Photograph[];
  onSelect: (index: number, trigger: HTMLElement | null) => void;
  /** Seconds for one full pass. Larger is slower. */
  speed?: number;
  /** Height of the strip. Photographs keep their own ratio within it. */
  height?: { xs: number; md: number; lg: number };
  direction?: 'left' | 'right';
}

export function AutoMarquee({
  photographs,
  onSelect,
  speed = 64,
  height = { xs: 220, md: 300, lg: 380 },
  direction = 'left',
}: AutoMarqueeProps) {
  const reduced = usePrefersReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Two identical runs: the animation moves exactly one run's width, so the
  // second run is sitting precisely where the first began when it loops.
  const runs = useMemo(() => [photographs, photographs], [photographs]);

  const handleSelect = useCallback(
    (index: number, element: HTMLElement | null) => onSelect(index, element),
    [onSelect],
  );

  if (photographs.length === 0) return null;

  return (
    <Box
      sx={{
        position: 'relative',
        overflowX: reduced ? 'auto' : 'hidden',
        overflowY: 'hidden',
        // Feathered ends, so photographs enter and leave the strip rather
        // than being chopped off at the viewport edge.
        maskImage: 'linear-gradient(to right, transparent 0, #000 7%, #000 93%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0, #000 7%, #000 93%, transparent 100%)',
        '&:hover .kc-marquee-track, &:focus-within .kc-marquee-track': {
          animationPlayState: 'paused',
        },
      }}
    >
      <Box
        ref={trackRef}
        className="kc-marquee-track"
        sx={{
          display: 'flex',
          width: 'max-content',
          gap: 'var(--kc-gallery-gap)',
          willChange: 'transform',
          animation: reduced ? 'none' : `${slide} ${speed}s linear infinite`,
          animationDirection: direction === 'right' ? 'reverse' : 'normal',
        }}
      >
        {runs.map((run, runIndex) =>
          run.map((photo, index) => (
            <Box
              key={`${runIndex}-${photo.id}`}
              component="button"
              type="button"
              onClick={(event: React.MouseEvent<HTMLElement>) =>
                handleSelect(index, event.currentTarget)
              }
              onMouseDown={suppressFocusScroll}
              // The duplicate run is decorative: screen readers and the
              // keyboard only ever meet each photograph once.
              aria-hidden={runIndex === 1 ? true : undefined}
              tabIndex={runIndex === 1 ? -1 : undefined}
              aria-label={`Open photograph: ${photo.alt}`}
              sx={{
                flex: '0 0 auto',
                height: { xs: height.xs, md: height.md, lg: height.lg },
                p: 0,
                border: 0,
                background: 'none',
                cursor: 'zoom-in',
                '& .kc-marquee-img': {
                  transition: 'opacity var(--kc-duration-hover) var(--kc-ease)',
                },
                '@media (hover: hover) and (pointer: fine)': {
                  '&:hover .kc-marquee-img': { opacity: 0.82 },
                },
              }}
            >
              <PhotoImage
                photo={photo}
                fit="cover"
                className="kc-marquee-img"
                sizes={`(max-width: 767px) ${Math.round(height.xs * photo.aspectRatio)}px, (max-width: 1023px) ${Math.round(height.md * photo.aspectRatio)}px, ${Math.round(height.lg * photo.aspectRatio)}px`}
                sx={{
                  height: '100%',
                  width: 'auto',
                  aspectRatio: `${photo.width} / ${photo.height}`,
                }}
              />
            </Box>
          )),
        )}
      </Box>
    </Box>
  );
}

export default AutoMarquee;
