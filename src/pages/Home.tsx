/**
 * Homepage — the photographs are the page.
 *
 * Composition, top to bottom:
 *
 *  1. Cinematic hero. The photograph, whole and uncropped, sitting in a field
 *     built from a blurred copy of itself so there is no pasted-on rectangle,
 *     alongside a short, factual account of the work.
 *  2. A continuously sliding strip. It drifts on its own, pauses under a
 *     pointer, and stops entirely under reduced motion. It carries the
 *     opening run of the portfolio rather than the whole library: every
 *     photograph that scrolls into the strip is one the browser then has to
 *     fetch, so a strip of everything turns the landing page into a slow
 *     download of the entire gallery for a visitor who simply sits still.
 *  3. A composed triptych: three portraits standing on one ground line,
 *     the tallest in the middle, with a small scroll-linked float. See the
 *     note above the section for why it is built this way.
 *  4. Selected work, as a sliding carousel with the neighbouring photographs
 *     peeking in at the edges.
 *
 * On mobile the composition flattens into a single intentional vertical
 * column rather than a squeezed copy of the desktop arrangement.
 */

import { useCallback, useMemo, useRef } from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { PhotoImage } from '../components/common/PhotoImage';
import { CinematicHero } from '../components/gallery/CinematicHero';
import { cappedWidth } from '../components/gallery/layout';
import { AutoMarquee } from '../components/gallery/AutoMarquee';
import { PeekCarousel } from '../components/gallery/PeekCarousel';
import { SectionLabel } from '../components/common/SectionLabel';
import { PageTransition } from '../components/common/PageTransition';
import { useLightbox } from '../features/lightbox/useLightbox';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  compositionPhotographs,
  featuredPhotographs,
  heroPhotograph,
  photographs,
} from '../data/gallery';
import type { Photograph } from '../types/photography';
import { suppressFocusScroll } from '../utils/focus';
import { routes, workLabel } from '../constants/navigation';
import { site } from '../config/site';
import { revealImage, revealUp, revealViewport } from '../components/animations/variants';

/**
 * How much of the sequence the sliding strip carries. Enough that it never
 * looks like a short loop, few enough that sitting on the landing page does
 * not quietly download the whole gallery.
 */
const MARQUEE_COUNT = 14;

export function Home() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg'));
  const reduced = usePrefersReducedMotion();
  const { open } = useLightbox();

  useDocumentMeta({ title: site.seo.title, description: site.seo.description });

  const compositionRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: compositionRef,
    offset: ['start end', 'end start'],
  });

  // Scroll-linked float. Small, opposing, desktop-only — never ambient motion
  // that runs on its own.
  //
  // Deliberately gentler than it was. The three frames now share a ground
  // line, and that line is the thing holding the composition together; a
  // 40px swing broke it on every scroll and made three photographs that are
  // meant to read as one picture look like three that had come loose.
  const linked = isDesktop && !reduced;
  const driftA = useTransform(scrollYProgress, [0, 1], linked ? [16, -16] : [0, 0]);
  const driftB = useTransform(scrollYProgress, [0, 1], linked ? [-11, 11] : [0, 0]);
  const driftC = useTransform(scrollYProgress, [0, 1], linked ? [9, -9] : [0, 0]);

  // The hero already leads the page, so Selected Work skips it — repeating it
  // immediately below is redundant, and it would also make the browser fetch
  // the same photograph a second time at the carousel's size.
  const selected = useMemo(() => featuredPhotographs.filter((p) => p.id !== heroPhotograph.id), []);

  const openSelected = useCallback(
    (index: number, trigger: HTMLElement | null) => open(selected, index, trigger),
    [open, selected],
  );

  const openAll = useCallback(
    (index: number, trigger: HTMLElement | null) => open(photographs, index, trigger),
    [open],
  );

  // The strip shows the opening run of the sequence; indices therefore line up
  // with `photographs`, so opening one still lands in the full portfolio and
  // previous/next walk everything.
  const marquee = useMemo(() => photographs.slice(0, MARQUEE_COUNT), []);

  // Curated by id in photographs.ts: three visibly different pieces of work,
  // with a full-length frame in the centre. Opening one shows it in the
  // context of the whole portfolio, so previous/next walk the real sequence.
  const composition = compositionPhotographs;

  const openComposition = useCallback(
    (photo: Photograph, trigger: HTMLElement | null) => {
      const index = photographs.findIndex((p) => p.id === photo.id);
      if (index >= 0) open(photographs, index, trigger);
    },
    [open],
  );

  return (
    <PageTransition>
      {/* ---------------------------------------------------------------- */}
      {/* 1. Cinematic hero                                                */}
      {/* ---------------------------------------------------------------- */}
      <CinematicHero photo={heroPhotograph} />

      {/* ---------------------------------------------------------------- */}
      {/* 2. Continuously sliding strip                                    */}
      {/* ---------------------------------------------------------------- */}
      <Box
        component="section"
        aria-label="A moving selection from the portfolio"
        sx={{
          backgroundColor: 'var(--kc-deep-black)',
          py: { xs: 4, lg: 6 },
          borderTop: '1px solid var(--kc-dark-border)',
        }}
      >
        <AutoMarquee photographs={marquee} onSelect={openAll} speed={72} />
      </Box>

      {/* ---------------------------------------------------------------- */}
      {/* 3. Two-tone floating composition                                 */}
      {/* ---------------------------------------------------------------- */}
      <Box
        component="section"
        ref={compositionRef}
        aria-label="Portrait composition"
        sx={{
          backgroundColor: 'var(--kc-ivory)',
          py: 'var(--kc-section-tight)',
          overflow: 'hidden',
        }}
      >
        <Box sx={{ maxWidth: 'var(--kc-max-width)', mx: 'auto', px: 'var(--kc-gutter)' }}>
          <Box
            component={motion.div}
            variants={revealUp}
            initial="hidden"
            whileInView="visible"
            viewport={revealViewport}
            sx={{ mb: { xs: 4, lg: 5 } }}
          >
            <SectionLabel>Portrait</SectionLabel>
          </Box>

          {/*
            Three portraits standing on one ground line.

            The arrangement before this one staggered all three tops by
            different amounts and pulled the right-hand frame 16% across its
            neighbour. Two things went wrong with it. The staggered tops with
            no shared edge anywhere read as a descending staircase rather than
            a composition — nothing lined up, so nothing looked placed. And
            the overlap grazed the centre figure instead of landing on empty
            backdrop, which made the frame in front look dropped rather than
            arranged.

            Aligning the bottoms fixes both at once. The three share a ground
            line, the differing heights do the composing, and because the
            centre frame is the tallest it rises above its neighbours on its
            own — no offsets needed, nothing overlapping anything.
          */}
          <Box
            sx={{
              display: 'grid',
              // Tracks size to the frames themselves and the group is centred,
              // so the three photographs sit close together as one composition
              // instead of drifting apart across equal thirds of a wide screen.
              gridTemplateColumns: { xs: '1fr', lg: 'auto auto auto' },
              justifyContent: { lg: 'center' },
              gap: { xs: 'var(--kc-section-tight)', lg: 'clamp(1rem, 1.6vw, 2rem)' },
              // The ground line.
              alignItems: { lg: 'end' },
              justifyItems: 'center',
            }}
          >
            {composition[0] ? (
              <Box component={motion.div} style={{ y: driftA }}>
                <CompositionFrame
                  photo={composition[0]}
                  onOpen={openComposition}
                  priority
                  heightBudget={0.54}
                  maxPx={380}
                  sizes="(max-width: 1023px) min(380px, calc(100vw - 2rem)), 380px"
                />
              </Box>
            ) : null}

            {composition[1] ? (
              <Box component={motion.div} style={{ y: driftB }} sx={{ position: 'relative' }}>
                <CompositionFrame
                  photo={composition[1]}
                  onOpen={openComposition}
                  heightBudget={0.7}
                  maxPx={470}
                  sizes="(max-width: 1023px) min(470px, calc(100vw - 2rem)), 470px"
                />
              </Box>
            ) : null}

            {composition[2] ? (
              <Box component={motion.div} style={{ y: driftC }} sx={{ position: 'relative' }}>
                <CompositionFrame
                  photo={composition[2]}
                  onOpen={openComposition}
                  heightBudget={0.47}
                  maxPx={330}
                  sizes="(max-width: 1023px) min(330px, calc(100vw - 2rem)), 330px"
                />
              </Box>
            ) : null}
          </Box>
        </Box>
      </Box>

      {/* ---------------------------------------------------------------- */}
      {/* 4. Selected work                                                 */}
      {/* ---------------------------------------------------------------- */}
      <Box
        component="section"
        aria-labelledby="kc-selected-heading"
        sx={{
          backgroundColor: 'var(--kc-white)',
          py: 'var(--kc-section-tight)',
          borderTop: '1px solid var(--kc-warm-grey)',
          overflow: 'hidden',
        }}
      >
        <Box
          component={motion.div}
          variants={revealUp}
          initial="hidden"
          whileInView="visible"
          viewport={revealViewport}
          sx={{
            maxWidth: 'var(--kc-max-width)',
            mx: 'auto',
            px: 'var(--kc-gutter)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 2,
            mb: { xs: 3.5, lg: 5 },
          }}
        >
          <Box component="h2" id="kc-selected-heading" sx={{ typography: 'h2', m: 0 }}>
            Selected {workLabel}
          </Box>
          <Box component={Link} to={routes.work} sx={inlineLinkSx}>
            View all
            <ArrowRight size={15} strokeWidth={1.4} aria-hidden="true" />
          </Box>
        </Box>

        <PeekCarousel photographs={selected} onSelect={openSelected} label="Selected work" />
      </Box>
    </PageTransition>
  );
}

const inlineLinkSx = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 1,
  typography: 'nav',
  color: 'text.secondary',
  transition: 'color var(--kc-duration-hover) var(--kc-ease)',
  '& svg': { transition: 'transform var(--kc-duration-hover) var(--kc-ease)' },
  '&:hover': { color: 'var(--kc-black)' },
  '&:hover svg': { transform: 'translateX(4px)' },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    '& svg': { transition: 'none' },
    '&:hover svg': { transform: 'none' },
  },
} as const;

/**
 * A photograph in the floating composition.
 *
 * A button rather than a link: there is nowhere to navigate to any more, and
 * the photograph itself is the thing on offer. `suppressFocusScroll` keeps a
 * mouse press from scrolling the drifting composition under the pointer.
 */
function CompositionFrame({
  photo,
  sizes,
  heightBudget,
  maxPx,
  onOpen,
  priority = false,
}: {
  photo: Photograph;
  sizes: string;
  /** Share of the viewport height this frame may occupy. */
  heightBudget: number;
  /** Hard pixel ceiling on large screens. */
  maxPx: number;
  onOpen: (photo: Photograph, trigger: HTMLElement | null) => void;
  priority?: boolean;
}) {
  return (
    <Box
      component={motion.div}
      variants={revealImage}
      initial="hidden"
      whileInView="visible"
      viewport={revealViewport}
      sx={{
        // Sized from the viewport HEIGHT, not its width: a tall portrait laid
        // out by width alone grows past the screen on a wide monitor. An
        // explicit width (rather than a max) is what the grid needs — a
        // `justify-self` track shrink-wraps its item, so a percentage width
        // inside it collapses to the image's intrinsic size.
        width: cappedWidth(photo.aspectRatio, heightBudget, maxPx),
        maxWidth: '100%',
      }}
    >
      <Box
        component="button"
        type="button"
        onClick={(event: React.MouseEvent<HTMLElement>) => onOpen(photo, event.currentTarget)}
        onMouseDown={suppressFocusScroll}
        aria-label={`Open photograph: ${photo.alt}`}
        sx={{
          display: 'block',
          backgroundColor: 'var(--kc-ivory)',
          width: '100%',
          p: 0,
          border: 0,
          cursor: 'zoom-in',
          '& .kc-frame-img': { transition: 'transform 700ms var(--kc-ease)' },
          '@media (hover: hover) and (pointer: fine)': {
            '&:hover .kc-frame-img': { transform: 'scale(1.03)' },
          },
          '@media (prefers-reduced-motion: reduce)': {
            '& .kc-frame-img': { transition: 'none' },
            '&:hover .kc-frame-img': { transform: 'none' },
          },
        }}
      >
        <Box sx={{ overflow: 'hidden' }}>
          <PhotoImage
            photo={photo}
            sizes={sizes}
            fit="cover"
            className="kc-frame-img"
            priority={priority}
          />
        </Box>
      </Box>
    </Box>
  );
}

export default Home;
