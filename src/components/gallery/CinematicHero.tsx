/**
 * Landing hero — a cinematic dark studio.
 *
 * The whole viewport is one photograph. Not a picture placed on a page with a
 * background behind it: a single image in which the studio backdrop, the
 * floor, the light falloff and the model are all continuous, because they came
 * out of the same frame.
 *
 * That continuity is built at build time, not here. `generate-hero-plate.mjs`
 * takes the master photograph and rebuilds its own studio around it from a
 * measurement of the light in its margins, plus neutral grain at the amplitude
 * of its own backdrop. Because the surround is the photograph's own measured
 * light, there is no boundary to hide — no rectangle, no blurred stand-in, no
 * gradient pretending to match. See doc/DESIGN_SYSTEM.md.
 *
 * Two plates exist. The 16:9 one serves desktop and tablet, the 0.59 one
 * phones — and on a phone the plate is the whole master at its full width, so
 * nothing is cropped and nothing is invented at the sides. `object-position`
 * is set to where the model actually stands, so any crop takes backdrop.
 *
 * Nothing is laid over the model. The type sits in the dark corners, where the
 * studio is already near-black, behind a scrim confined to the bottom of the
 * screen, so she is never darkened.
 */

import { useRef } from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, type Variants } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import type { Photograph } from '../../types/photography';
import { heroPlateTall, heroPlateWide } from '../../data/generated/hero-plate';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { routes, workLabel } from '../../constants/navigation';
import { site } from '../../config/site';

export interface CinematicHeroProps {
  /** Supplies the accessible description; the plate is generated from it. */
  photo: Photograph;
}

/** Shared styling for the two small labels bracketing the heading. */
const labelSx = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  m: 0,
  typography: 'label',
  color: 'var(--kc-dark-text-secondary)',
} as const;

/** Staggered entrance for the editorial line. */
const heroText: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.11, delayChildren: 0.25 } },
};

const heroTextItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
};

/** Where the model stands in each plate, so a crop only ever takes backdrop. */
const FOCUS = { wide: '62% 48%', tall: '50% 45%' } as const;

export function CinematicHero({ photo }: CinematicHeroProps) {
  const theme = useTheme();
  const isWide = useMediaQuery(theme.breakpoints.up('md'));
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);

  const plate = isWide ? heroPlateWide : heroPlateTall;
  const focus = isWide ? FOCUS.wide : FOCUS.tall;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  // A slow drift as the hero leaves: the studio recedes rather than scrolls.
  const drift = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['0%', '7%']);
  const fade = useTransform(scrollYProgress, [0, 0.85], reduced ? [1, 1] : [1, 0.5]);

  return (
    <Box
      component="section"
      ref={sectionRef}
      aria-label="Featured photograph"
      sx={{
        position: 'relative',
        isolation: 'isolate',
        // `svh` so mobile browser chrome cannot crop into the figure.
        minHeight: { xs: '92svh', lg: '100svh' },
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        overflow: 'hidden',
        backgroundColor: 'var(--kc-deep-black)',
      }}
    >
      {/* The studio. */}
      <Box
        component={motion.div}
        style={{ y: drift, opacity: fade }}
        sx={{ position: 'absolute', inset: 0, zIndex: -2 }}
      >
        {/*
          Not a button. The plate is the page's environment, not a gallery
          thumbnail: a full-viewport click target that opened a lightbox would
          surprise anyone clicking what looks like empty studio floor, and it
          would put an odd stop in the keyboard order. The Explore link is
          the action here.
        */}
        <Box sx={{ width: '100%', height: '100%' }}>
          <Box
            component={motion.picture}
            initial={reduced ? false : { opacity: 0, scale: 1.035 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
            sx={{ display: 'block', width: '100%', height: '100%' }}
          >
            <source type="image/avif" srcSet={plate.srcSet.avif} sizes="100vw" />
            <source type="image/webp" srcSet={plate.srcSet.webp} sizes="100vw" />
            <Box
              component="img"
              src={plate.fallbackSrc}
              srcSet={plate.srcSet.jpeg}
              sizes="100vw"
              alt={photo.alt}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              draggable={false}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: focus,
              }}
            />
          </Box>
        </Box>
      </Box>

      {/*
        A scrim for the type only. It is confined to the top and bottom bands,
        where the studio is already near-black, and is fully transparent across
        the middle two thirds — so the model is never dimmed.
      */}
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: -1,
          background:
            'linear-gradient(to bottom, rgba(12,12,12,0.34) 0%, rgba(12,12,12,0) 20%, rgba(12,12,12,0) 64%, rgba(12,12,12,0.66) 100%)',
        }}
      />

      {/*
        The editorial line, centre-left. It sits in the dark half of the
        studio, clear of the figure at every width — the model stays the
        subject and the type keeps her company.
      */}
      <Box
        component={motion.div}
        variants={heroText}
        initial={reduced ? false : 'hidden'}
        animate="visible"
        className="kc-on-dark"
        sx={{
          position: 'relative',
          flex: 1,
          display: 'flex',
          alignItems: { xs: 'flex-end', md: 'center' },
          pb: { xs: 1.5, md: 0 },
          width: '100%',
          maxWidth: 'var(--kc-max-width)',
          mx: 'auto',
          px: 'var(--kc-gutter)',
          pt: 'var(--kc-header-clearance)',
          color: 'var(--kc-dark-text)',
        }}
      >
        <Box sx={{ maxWidth: { xs: '20rem', md: '26rem' } }}>
          <Box component={motion.p} variants={heroTextItem} sx={labelSx}>
            <Box
              aria-hidden="true"
              sx={{ width: 26, height: '1px', backgroundColor: 'var(--kc-gold)' }}
            />
            The Art of Fashion
          </Box>

          <Box
            component={motion.h1}
            variants={heroTextItem}
            sx={{
              my: { xs: 2, md: 2.5 },
              fontFamily: 'var(--kc-font-heading)',
              fontWeight: 300,
              fontSize: 'clamp(2.05rem, 1.25rem + 3.3vw, 4.75rem)',
              lineHeight: 1.02,
              letterSpacing: '0.005em',
              color: 'var(--kc-dark-text)',
            }}
          >
            <Box component="span" sx={{ display: 'block' }}>
              Beyond
            </Box>
            {/* The turn into italic is the one flourish on this page. */}
            <Box
              component="span"
              sx={{ display: 'block', fontStyle: 'italic', color: 'var(--kc-gold)' }}
            >
              the Frame.
            </Box>
          </Box>

          <Box component={motion.p} variants={heroTextItem} sx={labelSx}>
            Fashion · Editorial · Portrait
          </Box>
        </Box>
      </Box>

      {/* Secondary branding and one link, in the dark corners at the foot. */}
      <Box
        component={motion.div}
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.6 }}
        className="kc-on-dark"
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: 'var(--kc-max-width)',
          mx: 'auto',
          px: 'var(--kc-gutter)',
          pb: 'calc(var(--kc-safe-bottom) + clamp(1.5rem, 3vw, 2.75rem))',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 2.5,
          color: 'var(--kc-dark-text)',
        }}
      >
        {/* The monogram in the navigation leads; this is the full name. */}
        <Box
          sx={{
            fontFamily: 'var(--kc-font-body)',
            fontWeight: 500,
            fontSize: 'clamp(0.7rem, 0.66rem + 0.2vw, 0.8rem)',
            letterSpacing: '0.34em',
            lineHeight: 1.4,
            color: 'var(--kc-dark-text-secondary)',
          }}
        >
          {site.brandName}
        </Box>

        <Box
          component={Link}
          to={routes.work}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1.25,
            typography: 'nav',
            color: 'var(--kc-dark-text)',
            pb: 0.75,
            borderBottom: '1px solid rgba(182, 155, 120, 0.85)',
            transition:
              'gap var(--kc-duration-hover) var(--kc-ease), border-color var(--kc-duration-hover) var(--kc-ease), transform var(--kc-duration-press) var(--kc-ease)',
            '& svg': { transition: 'transform var(--kc-duration-nav) var(--kc-ease)' },
            '&:hover': { gap: 2, borderBottomColor: 'var(--kc-gold)' },
            '&:hover svg': { transform: 'translateY(3px)' },
            '&:active': { transform: 'translateY(1px)' },
            '@media (prefers-reduced-motion: reduce)': {
              transition: 'none',
              '& svg': { transition: 'none' },
              '&:hover': { gap: 1.25 },
              '&:hover svg': { transform: 'none' },
              '&:active': { transform: 'none' },
            },
          }}
        >
          Explore {workLabel}
          <ArrowDown size={15} strokeWidth={1.4} aria-hidden="true" />
        </Box>
      </Box>
    </Box>
  );
}

export default CinematicHero;
