/**
 * About — deliberately minimal.
 *
 * The photographer's portrait, name, title and three short paragraphs. No
 * timeline, no statistics, no testimonials, no client list. The portrait used
 * here is the one photograph in the library identified as the photographer's
 * own (`KC_profile`), never a model's photograph.
 */

import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { PhotoImage } from '../components/common/PhotoImage';
import { SectionLabel } from '../components/common/SectionLabel';
import { PageTransition } from '../components/common/PageTransition';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { photographerPortrait } from '../data/gallery';
import { site } from '../config/site';
import { routes } from '../constants/navigation';
import { revealUp, staggerContainer, staggerItem } from '../components/animations/variants';

/**
 * Two paragraphs, not three. The original third restated the first two in
 * other words, and this page is meant to be read in a breath.
 */
const PARAGRAPHS = [
  'I am a fashion and editorial photographer, creating imagery that brings together fashion, creativity and storytelling.',
  'Inspired by contemporary fashion and luxury aesthetics, my work explores the relationship between lighting, composition, styling and expression — imagery that captures emotion, personality and a distinctive visual identity.',
];

export function About() {
  useDocumentMeta({
    title: 'About',
    description: `${site.photographer.name} — ${site.photographer.title}. Fashion, editorial and portrait photography exploring lighting, composition, styling and expression.`,
    type: 'profile',
  });

  return (
    <PageTransition>
      <Box
        sx={{
          maxWidth: 'var(--kc-max-width)',
          mx: 'auto',
          px: 'var(--kc-gutter)',
          pt: 'calc(var(--kc-header-clearance) + 1.5rem)',
          pb: 'var(--kc-section)',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            // The portrait is supporting material, not the subject of the
            // page: a narrow column that sits alongside the writing rather
            // than towering over it.
            gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 0.48fr) minmax(0, 1fr)' },
            gap: { xs: 4, md: 'clamp(2.5rem, 5vw, 5.5rem)' },
            alignItems: 'start',
          }}
        >
          {/* Portrait */}
          {photographerPortrait ? (
            <Box
              component={motion.div}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              sx={{
                // The photograph leads on every screen. On a phone the page
                // opens on the portrait, then the name, then the writing.
                order: 1,
                position: { md: 'sticky' },
                top: { md: 'calc(var(--kc-header-clearance) + 1rem)' },
                // Capped so it stays in proportion with the text beside it at
                // every width, and never dominates the page on a large screen.
                maxWidth: { xs: 280, sm: 320, md: 340 },
                mx: { xs: 'auto', md: 0 },
                width: '100%',
              }}
            >
              <PhotoImage
                photo={photographerPortrait}
                priority
                fit="cover"
                sizes="(max-width: 767px) min(280px, calc(100vw - 2rem)), 340px"
              />
              {/* On a phone the name appears immediately below anyway, so the
                  caption would simply repeat it. */}
              <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  mt: 1.75,
                  typography: 'caption',
                  color: 'text.secondary',
                }}
              >
                {site.photographer.nameDisplay}
              </Box>
            </Box>
          ) : null}

          {/* Text */}
          <Box
            component={motion.div}
            variants={staggerContainer(0.09, 0.1)}
            initial="hidden"
            animate="visible"
            sx={{ order: 2, maxWidth: { md: '38rem' } }}
          >
            <Box component={motion.div} variants={revealUp}>
              <SectionLabel>About</SectionLabel>
            </Box>

            {/* The display lockup, as on the hero and in the footer. */}
            <Box
              component={motion.h1}
              variants={staggerItem}
              sx={{
                typography: 'h3',
                fontFamily: 'var(--kc-font-heading)',
                fontWeight: 300,
                letterSpacing: '0.06em',
                lineHeight: 1.1,
                mt: 2.5,
              }}
            >
              {site.photographer.nameDisplay}
            </Box>

            <Box
              component={motion.p}
              variants={staggerItem}
              sx={{ mt: 1.75, mb: 4, typography: 'label', color: 'text.secondary' }}
            >
              {site.photographer.title}
            </Box>

            {PARAGRAPHS.map((text) => (
              <Box
                key={text.slice(0, 24)}
                component={motion.p}
                variants={staggerItem}
                sx={{ typography: 'subtitle1', color: 'text.primary', mb: 3 }}
              >
                {text}
              </Box>
            ))}

            <Box
              component={motion.div}
              variants={staggerItem}
              sx={{ mt: 5, display: 'flex', flexWrap: 'wrap', gap: { xs: 3, sm: 4.5 } }}
            >
              <Box component={Link} to={routes.work} sx={inlineLinkSx}>
                View the work
                <ArrowRight size={15} strokeWidth={1.4} aria-hidden="true" />
              </Box>
              <Box component={Link} to={routes.contact} sx={inlineLinkSx}>
                Get in touch
                <ArrowRight size={15} strokeWidth={1.4} aria-hidden="true" />
              </Box>
            </Box>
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

export default About;
