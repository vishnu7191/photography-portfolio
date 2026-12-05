/**
 * Homepage — the photographs are the page.
 *
 * Composition, top to bottom:
 *
 *  1. Cinematic hero. The photograph, whole and uncropped, sitting in a field
 *     built from a blurred copy of itself so there is no pasted-on rectangle,
 *     alongside a short, factual account of the work.
 *  2. A continuously sliding strip of the library. It drifts on its own,
 *     pauses under a pointer, and stops entirely under reduced motion.
 *  3. Two-tone floating composition. Three photographs in an asymmetric,
 *     lightly overlapping arrangement with scroll-linked drift. Overlaps fall
 *     on empty backdrop only, and the frame in front is always the smaller one
 *     so nothing important is covered.
 *  4. Selected work, as a sliding carousel with the neighbouring photographs
 *     peeking in at the edges.
 *  5. Collections — a minimal typographic index.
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
  categoryLabel,
  collections,
  featuredPhotographs,
  heroPhotograph,
  photographs,
} from '../data/gallery';
import { routes } from '../constants/navigation';
import { site } from '../config/site';
import {
  revealImage,
  revealUp,
  revealViewport,
  staggerContainer,
  staggerItem,
} from '../components/animations/variants';

/** The three photographs used in the floating composition. */
const COMPOSITION_COUNT = 3;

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

  // Scroll-linked drift. Small, opposing, desktop-only — never ambient motion
  // that runs on its own.
  const linked = isDesktop && !reduced;
  const driftA = useTransform(scrollYProgress, [0, 1], linked ? [40, -40] : [0, 0]);
  const driftB = useTransform(scrollYProgress, [0, 1], linked ? [-28, 28] : [0, 0]);
  const driftC = useTransform(scrollYProgress, [0, 1], linked ? [22, -22] : [0, 0]);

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

  // One photograph from each of three different collections, so the
  // composition shows the range of the work rather than three frames from the
  // same shoot carrying the same label.
  const composition = collections
    .filter((c) => c.cover.id !== heroPhotograph.id)
    .slice(0, COMPOSITION_COUNT)
    .map((c) => c.cover);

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
        <AutoMarquee photographs={photographs} onSelect={openAll} speed={72} />
      </Box>

      {/* ---------------------------------------------------------------- */}
      {/* 3. Two-tone floating composition                                 */}
      {/* ---------------------------------------------------------------- */}
      <Box
        component="section"
        ref={compositionRef}
        aria-label="Editorial composition"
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
            <SectionLabel>Editorial</SectionLabel>
          </Box>

          <Box
            sx={{
              display: 'grid',
              // Tracks size to the frames themselves and the group is centred,
              // so the three photographs sit close together as one composition
              // instead of drifting apart across equal thirds of a wide screen.
              gridTemplateColumns: { xs: '1fr', lg: 'auto auto auto' },
              justifyContent: { lg: 'center' },
              gap: { xs: 'var(--kc-section-tight)', lg: 'clamp(0.75rem, 1.4vw, 1.75rem)' },
              alignItems: { lg: 'start' },
              justifyItems: 'center',
            }}
          >
            {composition[0] ? (
              <Box component={motion.div} style={{ y: driftA }} sx={{ pt: { lg: 11 } }}>
                <CompositionFrame
                  photoId={composition[0].id}
                  priority
                  heightBudget={0.46}
                  maxPx={330}
                  sizes="(max-width: 1023px) min(330px, calc(100vw - 2rem)), 330px"
                />
              </Box>
            ) : null}

            {composition[1] ? (
              <Box component={motion.div} style={{ y: driftB }} sx={{ position: 'relative' }}>
                <CompositionFrame
                  photoId={composition[1].id}
                  heightBudget={0.58}
                  maxPx={420}
                  sizes="(max-width: 1023px) min(420px, calc(100vw - 2rem)), 420px"
                />
              </Box>
            ) : null}

            {composition[2] ? (
              <Box
                component={motion.div}
                style={{ y: driftC }}
                sx={{
                  pt: { lg: 22 },
                  // A deliberate, shallow overlap onto the empty backdrop at
                  // the edge of its neighbour — never across a subject. The
                  // frame in front is always the smaller one.
                  ml: { lg: '-16%' },
                  zIndex: 2,
                  position: 'relative',
                }}
              >
                <CompositionFrame
                  photoId={composition[2].id}
                  heightBudget={0.38}
                  maxPx={280}
                  sizes="(max-width: 1023px) min(280px, calc(100vw - 2rem)), 280px"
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
            Selected Work
          </Box>
          <Box component={Link} to={routes.work} sx={inlineLinkSx}>
            View all work
            <ArrowRight size={15} strokeWidth={1.4} aria-hidden="true" />
          </Box>
        </Box>

        <PeekCarousel photographs={selected} onSelect={openSelected} label="Selected work" />
      </Box>

      {/* ---------------------------------------------------------------- */}
      {/* 5. Collections                                                   */}
      {/* ---------------------------------------------------------------- */}
      <Box
        component="section"
        aria-labelledby="kc-collections-heading"
        sx={{ backgroundColor: 'var(--kc-ivory)', py: 'var(--kc-section-tight)' }}
      >
        <Box sx={{ maxWidth: 'var(--kc-max-width)', mx: 'auto', px: 'var(--kc-gutter)' }}>
          <Box
            component={motion.div}
            variants={revealUp}
            initial="hidden"
            whileInView="visible"
            viewport={revealViewport}
            sx={{ mb: { xs: 4, lg: 6 } }}
          >
            <SectionLabel>Collections</SectionLabel>
            <Box component="h2" id="kc-collections-heading" sx={{ typography: 'h2', mt: 2 }}>
              Bodies of work
            </Box>
          </Box>

          <Box
            component={motion.ul}
            variants={staggerContainer(0.06)}
            initial="hidden"
            whileInView="visible"
            viewport={revealViewport}
            sx={{ borderTop: '1px solid var(--kc-warm-grey)', m: 0, p: 0 }}
          >
            {collections.map((collection) => (
              <Box component={motion.li} key={collection.slug} variants={staggerItem}>
                <Box
                  component={Link}
                  to={routes.collection(collection.slug)}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr auto', md: '1fr 1fr auto' },
                    alignItems: 'center',
                    gap: 2,
                    py: { xs: 2.5, md: 3.25 },
                    borderBottom: '1px solid var(--kc-warm-grey)',
                    transition: 'padding-inline-start var(--kc-duration-nav) var(--kc-ease)',
                    '& .kc-collection-title': {
                      transition: 'color var(--kc-duration-hover) var(--kc-ease)',
                    },
                    '& svg': { transition: 'transform var(--kc-duration-nav) var(--kc-ease)' },
                    '@media (hover: hover) and (pointer: fine)': {
                      '&:hover': { paddingInlineStart: '0.75rem' },
                      '&:hover .kc-collection-title': { color: 'var(--kc-gold)' },
                      '&:hover svg': { transform: 'translateX(5px)' },
                    },
                    '@media (prefers-reduced-motion: reduce)': {
                      transition: 'none',
                      '&:hover': { paddingInlineStart: 0 },
                      '& svg': { transition: 'none' },
                    },
                  }}
                >
                  <Box
                    className="kc-collection-title"
                    sx={{ typography: 'h3', fontFamily: 'var(--kc-font-heading)' }}
                  >
                    {collection.title}
                  </Box>
                  <Box
                    sx={{
                      display: { xs: 'none', md: 'block' },
                      typography: 'label',
                      color: 'text.secondary',
                    }}
                  >
                    {categoryLabel(collection.category)}
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      typography: 'label',
                      color: 'text.secondary',
                    }}
                  >
                    {String(collection.count).padStart(2, '0')}
                    <ArrowRight size={15} strokeWidth={1.4} aria-hidden="true" />
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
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

/** A photograph in the floating composition, linked into its collection. */
function CompositionFrame({
  photoId,
  sizes,
  heightBudget,
  maxPx,
  priority = false,
}: {
  photoId: string;
  sizes: string;
  /** Share of the viewport height this frame may occupy. */
  heightBudget: number;
  /** Hard pixel ceiling on large screens. */
  maxPx: number;
  priority?: boolean;
}) {
  const photo = photographs.find((p) => p.id === photoId);
  if (!photo) return null;

  const collection = collections.find((c) => c.slug === photo.collection);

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
        component={Link}
        to={routes.collection(photo.collection)}
        aria-label={`${photo.alt} — view the ${collection?.title ?? photo.collection} collection`}
        sx={{
          display: 'block',
          backgroundColor: 'var(--kc-ivory)',
          width: '100%',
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
        <Box sx={{ mt: 1.5, typography: 'label', color: 'text.secondary' }}>
          {collection?.title ?? categoryLabel(photo.category)}
        </Box>
      </Box>
    </Box>
  );
}

export default Home;
