/**
 * The Work page's category filters.
 *
 * One line, always. On a phone the categories run past the right-hand edge and
 * the row scrolls with the thumb rather than wrapping into two or three
 * stacked lines, which is what made the top of the page read as a block of
 * navigation instead of a caption above the work.
 *
 * A row that scrolls has to say so, or the categories past the fold may as
 * well not exist. Three quiet signals do that, and all three are present only
 * while they are true:
 *
 *   - the row fades out at whichever edge has more beyond it
 *   - a chevron sits in that fade; pressing it scrolls on by most of a screen
 *   - the hairline under the row carries a gold bar showing how much of the
 *     row is on screen and where
 *
 * Nothing here animates on its own. The chevrons do not pulse, the bar does
 * not travel unprompted — they move when the visitor moves the row, and they
 * disappear at the ends. A filter row that is permanently waving at you is
 * worse than one that says nothing.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, ButtonBase } from '@mui/material';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { PhotographyCategory } from '../../types/photography';

export interface CategoryFilter {
  readonly id: PhotographyCategory | 'all';
  readonly label: string;
  readonly count: number;
}

export interface CategoryFilterRowProps {
  filters: readonly CategoryFilter[];
  active: PhotographyCategory | 'all';
  onChange: (id: PhotographyCategory | 'all') => void;
}

/** Below this many pixels from an end, treat the row as being at that end. */
const END_EPSILON = 2;

export function CategoryFilterRow({ filters, active, onChange }: CategoryFilterRowProps) {
  const reduced = usePrefersReducedMotion();
  const scrollerRef = useRef<HTMLElement | null>(null);
  const chipRefs = useRef(new Map<string, HTMLButtonElement>());

  const [metrics, setMetrics] = useState({ left: 0, max: 0, visible: 1, total: 1 });

  const measure = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setMetrics({
      left: el.scrollLeft,
      max: Math.max(0, el.scrollWidth - el.clientWidth),
      visible: el.clientWidth,
      total: el.scrollWidth,
    });
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  // Bring the selected filter into view inside its own scroller.
  //
  // Deliberately not `scrollIntoView`: that walks up the ancestor chain and
  // will scroll the *page* as well as the row, which on a phone yanks the
  // gallery out from under the thumb that just tapped a filter. Setting
  // `scrollLeft` on the one element that scrolls cannot do that.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const chip = chipRefs.current.get(active);
    if (!scroller || !chip) return;
    if (scroller.scrollWidth <= scroller.clientWidth) return;

    const target = chip.offsetLeft - (scroller.clientWidth - chip.offsetWidth) / 2;
    scroller.scrollTo({
      left: Math.max(0, Math.min(target, scroller.scrollWidth - scroller.clientWidth)),
      behavior: reduced ? 'auto' : 'smooth',
    });
  }, [active, reduced]);

  const nudge = useCallback(
    (direction: 1 | -1) => {
      const el = scrollerRef.current;
      if (!el) return;
      el.scrollBy({
        left: direction * el.clientWidth * 0.72,
        behavior: reduced ? 'auto' : 'smooth',
      });
    },
    [reduced],
  );

  const scrollable = metrics.max > END_EPSILON;
  const atStart = metrics.left <= END_EPSILON;
  const atEnd = metrics.left >= metrics.max - END_EPSILON;

  // The gold bar: as wide a share of the track as the row is a share of its
  // own scroll width, slid along by how far it has been scrolled.
  const thumbWidth = scrollable ? Math.max(0.18, metrics.visible / metrics.total) : 1;
  const thumbOffset = scrollable ? (metrics.left / metrics.max) * (1 - thumbWidth) : 0;

  return (
    <Box sx={{ position: 'relative', mb: { xs: 3, lg: 5 } }}>
      <Box
        component="nav"
        ref={scrollerRef}
        onScroll={measure}
        aria-label="Filter photography by category"
        sx={{
          display: 'flex',
          flexWrap: 'nowrap',
          gap: { xs: 2.25, md: 3.5 },
          alignItems: 'center',
          pb: { xs: 1.75, md: 2.25 },
          overflowX: 'auto',
          // Keep a rubber-band at the end of the row from turning into a
          // back-navigation gesture or a bounce of the whole page.
          overscrollBehaviorX: 'contain',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {filters.map((filter) => {
          const selected = filter.id === active;
          return (
            <ButtonBase
              key={filter.id}
              ref={(node: HTMLButtonElement | null) => {
                if (node) chipRefs.current.set(filter.id, node);
                else chipRefs.current.delete(filter.id);
              }}
              onClick={() => onChange(filter.id)}
              aria-pressed={selected}
              focusRipple={false}
              sx={{
                position: 'relative',
                borderRadius: 0,
                px: 0,
                py: 0.75,
                minHeight: 36,
                flex: '0 0 auto',
                whiteSpace: 'nowrap',
                typography: 'nav',
                color: selected ? 'var(--kc-black)' : 'text.secondary',
                transition: 'color var(--kc-duration-hover) var(--kc-ease)',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  insetInline: 0,
                  bottom: 0,
                  height: '1px',
                  backgroundColor: 'var(--kc-gold)',
                  transformOrigin: 'left center',
                  transform: selected ? 'scaleX(1)' : 'scaleX(0)',
                  transition: 'transform var(--kc-duration-nav) var(--kc-ease)',
                },
                '&:hover': { color: 'var(--kc-black)' },
                '&:hover::after, &:focus-visible::after': { transform: 'scaleX(1)' },
                '@media (prefers-reduced-motion: reduce)': {
                  transition: 'none',
                  '&::after': { transition: 'none' },
                },
              }}
            >
              {filter.label}
              <Box
                component="sup"
                aria-hidden="true"
                sx={{
                  ml: 0.75,
                  typography: 'caption',
                  fontSize: '0.625rem',
                  color: 'text.secondary',
                  verticalAlign: 'super',
                }}
              >
                {filter.count}
              </Box>
            </ButtonBase>
          );
        })}
      </Box>

      {/* The hairline, carrying the gold bar. The line is always there — it is
          the rule the rest of the page is set against — and the bar appears on
          it only when there is somewhere to scroll to. */}
      <Box
        aria-hidden="true"
        sx={{ position: 'relative', height: '1px', backgroundColor: 'var(--kc-warm-grey)' }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            // Held back from the full accent: the active filter's own
            // underline is directly above it, and two gold rules at the same
            // strength read as one confused pair rather than a state and a
            // position.
            backgroundColor: 'color-mix(in srgb, var(--kc-gold) 58%, transparent)',
            transformOrigin: 'left center',
            transform: `translateX(${thumbOffset * 100}%) scaleX(${thumbWidth})`,
            opacity: scrollable ? 1 : 0,
            transition:
              'transform var(--kc-duration-nav) var(--kc-ease), opacity var(--kc-duration-hover) var(--kc-ease)',
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          }}
        />
      </Box>

      {/* Edge fades and their chevrons, each mounted only while the row can
          actually move that way, so neither is ever a control that does
          nothing. */}
      {scrollable && !atStart ? (
        <EdgeControl side="left" onClick={() => nudge(-1)} label="Show earlier categories" />
      ) : null}
      {scrollable && !atEnd ? (
        <EdgeControl side="right" onClick={() => nudge(1)} label="Show more categories" />
      ) : null}
    </Box>
  );
}

function EdgeControl({
  side,
  onClick,
  label,
}: {
  side: 'left' | 'right';
  onClick: () => void;
  label: string;
}) {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight;
  const direction = side === 'left' ? 'to right' : 'to left';

  return (
    <Box
      sx={{
        position: 'absolute',
        [side]: 0,
        top: 0,
        bottom: '1px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: side === 'left' ? 'flex-start' : 'flex-end',
        width: 72,
        // The fade is the page's own background, so the row dissolves into
        // the page rather than under a grey panel.
        background: `linear-gradient(${direction}, var(--kc-ivory) 28%, color-mix(in srgb, var(--kc-ivory) 0%, transparent))`,
        // Mounted only while it can do something. A chevron that is present
        // but inert is a control that lies, and an assistive technology has no
        // way to tell that it has been faded out.
        animation: 'kc-edge-in var(--kc-duration-nav) var(--kc-ease)',
        '@keyframes kc-edge-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      }}
    >
      <ButtonBase
        onClick={onClick}
        aria-label={label}
        focusRipple={false}
        sx={{
          width: 32,
          height: 32,
          borderRadius: '999px',
          color: 'var(--kc-dark-grey)',
          transition:
            'color var(--kc-duration-hover) var(--kc-ease), transform var(--kc-duration-press) var(--kc-ease)',
          '&:hover': { color: 'var(--kc-black)' },
          '&:hover svg': { transform: `translateX(${side === 'left' ? '-2px' : '2px'})` },
          '&:active': { transform: 'scale(0.9)' },
          '& svg': { transition: 'transform var(--kc-duration-nav) var(--kc-ease)' },
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'none',
            '& svg': { transition: 'none' },
            '&:hover svg, &:active': { transform: 'none' },
          },
        }}
      >
        <Icon size={18} strokeWidth={1.4} aria-hidden="true" />
      </ButtonBase>
    </Box>
  );
}

export default CategoryFilterRow;
