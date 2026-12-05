/**
 * Sliding photography carousel with peeking neighbours.
 *
 * The current photograph sits centre stage with the previous and next ones
 * just visible at the edges, so there is always a visible cue that the run
 * continues. Built on native CSS scroll-snapping: touch momentum is the
 * platform's own, keyboard and screen readers get a plain scrollable list,
 * and there is no layout thrash from a JavaScript transform loop.
 *
 * It advances on its own, and stops the moment anyone interacts — pointer in,
 * keyboard focus, a touch, or a scroll of the track itself. Autoplay never
 * resumes after a deliberate interaction, so it cannot fight the visitor.
 * It does not autoplay at all under `prefers-reduced-motion`.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, IconButton } from '@mui/material';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Photograph } from '../../types/photography';
import { PhotoImage } from '../common/PhotoImage';
import { suppressFocusScroll } from '../../utils/focus';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { cappedWidth } from './layout';

export interface PeekCarouselProps {
  photographs: readonly Photograph[];
  onSelect: (index: number, trigger: HTMLElement | null) => void;
  /** Milliseconds each photograph is held before advancing. */
  interval?: number;
  label: string;
}

export function PeekCarousel({ photographs, onSelect, interval = 4200, label }: PeekCarouselProps) {
  const reduced = usePrefersReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<number | undefined>(undefined);
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  const count = photographs.length;

  const scrollToIndex = useCallback((target: number, smooth = true) => {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.children[target] as HTMLElement | undefined;
    if (!slide) return;
    track.scrollTo({
      left: slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }, []);

  /** Keeps the counter and dots in step with wherever the track actually is. */
  const handleScroll = useCallback(() => {
    if (frameRef.current !== undefined) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = undefined;
      const track = trackRef.current;
      if (!track) return;

      const centre = track.scrollLeft + track.clientWidth / 2;
      let nearest = 0;
      let bestDistance = Infinity;
      for (let i = 0; i < track.children.length; i += 1) {
        const slide = track.children[i] as HTMLElement;
        const slideCentre = slide.offsetLeft + slide.clientWidth / 2;
        const distance = Math.abs(slideCentre - centre);
        if (distance < bestDistance) {
          bestDistance = distance;
          nearest = i;
        }
      }
      setIndex(nearest);
    });
  }, []);

  const stopAutoplay = useCallback(() => setAutoplay(false), []);

  const go = useCallback(
    (delta: number) => {
      stopAutoplay();
      scrollToIndex((index + delta + count) % count);
    },
    [count, index, scrollToIndex, stopAutoplay],
  );

  useEffect(() => {
    if (!autoplay || reduced || count < 2) return;

    const timer = window.setInterval(() => {
      setIndex((current) => {
        const next = (current + 1) % count;
        scrollToIndex(next);
        return next;
      });
    }, interval);

    return () => window.clearInterval(timer);
  }, [autoplay, reduced, count, interval, scrollToIndex]);

  // The track opens with half a viewport of lead-in padding, so scrollLeft 0
  // would leave the first photograph off to the right. Centre it on mount,
  // without animation — this is the starting position, not a transition.
  useEffect(() => {
    scrollToIndex(0, false);
  }, [scrollToIndex]);

  useEffect(
    () => () => {
      if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  if (count === 0) return null;

  return (
    <Box
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={stopAutoplay}
      onPointerDown={stopAutoplay}
      onFocusCapture={stopAutoplay}
      sx={{ position: 'relative' }}
    >
      <Box
        ref={trackRef}
        onScroll={handleScroll}
        onWheel={stopAutoplay}
        sx={{
          display: 'flex',
          gap: 'var(--kc-gallery-gap)',
          overflowX: 'auto',
          overflowY: 'hidden',
          scrollSnapType: 'x mandatory',
          overscrollBehaviorX: 'contain',
          scrollbarWidth: 'none',
          // Side padding is what makes the neighbours peek: the first and last
          // photographs can still reach the centre of the track.
          // Half a track minus half a slide, so EVERY slide can reach the
          // centre — including the first and the last. With less than this the
          // scroll position clamps at the ends, the active photograph sits off
          // to one side, and it stops agreeing with the counter.
          px: 'max(1rem, calc(50% - 120px))',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {photographs.map((photo, i) => (
          <Box
            key={photo.id}
            component="button"
            type="button"
            onClick={(event: React.MouseEvent<HTMLElement>) => {
              stopAutoplay();
              onSelect(i, event.currentTarget);
            }}
            onMouseDown={suppressFocusScroll}
            aria-label={`Open photograph: ${photo.alt}`}
            aria-current={i === index ? 'true' : undefined}
            sx={{
              flex: '0 0 auto',
              // Sized from the viewport HEIGHT, not its width: a 2:3 portrait
              // at 44vw is taller than the screen on a wide monitor, and the
              // visitor ends up looking at a face rather than a photograph.
              width: { xs: '72vw', md: cappedWidth(photo.aspectRatio, 0.52, 460) },
              maxWidth: cappedWidth(photo.aspectRatio, 0.56, 460),
              scrollSnapAlign: 'center',
              p: 0,
              border: 0,
              background: 'none',
              cursor: 'zoom-in',
              // Neighbours sit well back so the centre photograph leads
              // unmistakably. At a gentler setting a high-contrast neighbour
              // still out-shouted a pale active frame, and the emphasis read
              // as if it were on the wrong photograph.
              opacity: i === index ? 1 : 0.3,
              transform: i === index ? 'scale(1)' : 'scale(0.92)',
              transition: 'opacity 520ms var(--kc-ease), transform 520ms var(--kc-ease)',
              '@media (prefers-reduced-motion: reduce)': {
                opacity: 1,
                transform: 'none',
                transition: 'none',
              },
            }}
          >
            <PhotoImage
              photo={photo}
              fit="cover"
              priority={i === 0}
              sizes="(max-width: 767px) 72vw, 460px"
            />
          </Box>
        ))}
      </Box>

      {/* Controls — a typographic counter between two hairline arrows */}
      <Box
        sx={{
          mt: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
        }}
      >
        <IconButton
          onClick={() => go(-1)}
          aria-label="Previous photograph"
          sx={{ borderRadius: '999px', border: '1px solid var(--kc-warm-grey)' }}
        >
          <ChevronLeft size={18} strokeWidth={1.3} aria-hidden="true" />
        </IconButton>

        <Box
          aria-live="polite"
          sx={{ typography: 'label', color: 'text.secondary', minWidth: 72, textAlign: 'center' }}
        >
          {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
        </Box>

        <IconButton
          onClick={() => go(1)}
          aria-label="Next photograph"
          sx={{ borderRadius: '999px', border: '1px solid var(--kc-warm-grey)' }}
        >
          <ChevronRight size={18} strokeWidth={1.3} aria-hidden="true" />
        </IconButton>
      </Box>
    </Box>
  );
}

export default PeekCarousel;
