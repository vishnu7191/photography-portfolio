/**
 * 404 — in keeping with the rest of the site, a photograph does the talking.
 *
 * Marked noindex so an unresolvable URL is never indexed as a real page.
 */

import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { PhotoImage } from '../components/common/PhotoImage';
import { SectionLabel } from '../components/common/SectionLabel';
import { PageTransition } from '../components/common/PageTransition';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { featuredPhotographs } from '../data/gallery';
import { routes } from '../constants/navigation';
import { staggerContainer, staggerItem } from '../components/animations/variants';

export function NotFound() {
  useDocumentMeta({
    title: 'Page not found',
    description: 'This page could not be found.',
    noIndex: true,
  });

  // A stable choice, so the page does not change between renders.
  const photo = featuredPhotographs[featuredPhotographs.length - 1] ?? featuredPhotographs[0];

  return (
    <PageTransition>
      <Box
        className="kc-on-dark"
        sx={{
          backgroundColor: 'var(--kc-deep-black)',
          color: 'var(--kc-dark-text)',
          pt: 'calc(var(--kc-header-clearance) + 1.5rem)',
          pb: 'var(--kc-section)',
          minHeight: { md: '100svh' },
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: 'var(--kc-max-width)',
            mx: 'auto',
            px: 'var(--kc-gutter)',
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 0.72fr)' },
            gap: { xs: 5, md: 'clamp(2.5rem, 5vw, 6rem)' },
            alignItems: 'center',
          }}
        >
          <Box
            component={motion.div}
            variants={staggerContainer(0.1, 0.05)}
            initial="hidden"
            animate="visible"
          >
            <Box component={motion.div} variants={staggerItem}>
              <SectionLabel onDark>Error 404</SectionLabel>
            </Box>

            <Box
              component={motion.h1}
              variants={staggerItem}
              sx={{ typography: 'display', mt: 3, mb: 3 }}
            >
              This frame is empty.
            </Box>

            <Box
              component={motion.p}
              variants={staggerItem}
              sx={{
                typography: 'subtitle1',
                color: 'var(--kc-dark-text-secondary)',
                maxWidth: '32rem',
                mb: 5,
              }}
            >
              The page you were looking for does not exist, or has moved. The photography is all
              still here.
            </Box>

            <Box
              component={motion.div}
              variants={staggerItem}
              sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 3, sm: 4.5 } }}
            >
              <Box component={Link} to={routes.work} sx={darkLinkSx}>
                View the work
                <ArrowRight size={15} strokeWidth={1.4} aria-hidden="true" />
              </Box>
              <Box component={Link} to={routes.home} sx={darkLinkSx}>
                Return home
                <ArrowRight size={15} strokeWidth={1.4} aria-hidden="true" />
              </Box>
            </Box>
          </Box>

          {photo ? (
            <Box
              component={motion.div}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            >
              <PhotoImage
                photo={photo}
                priority
                fit="cover"
                sizes="(max-width: 767px) calc(100vw - 2rem), min(36vw, 520px)"
                sx={{ backgroundColor: 'var(--kc-deep-black)' }}
              />
            </Box>
          ) : null}
        </Box>
      </Box>
    </PageTransition>
  );
}

const darkLinkSx = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 1,
  typography: 'nav',
  color: 'var(--kc-dark-text-secondary)',
  transition: 'color var(--kc-duration-hover) var(--kc-ease)',
  '& svg': { transition: 'transform var(--kc-duration-hover) var(--kc-ease)' },
  '&:hover': { color: 'var(--kc-dark-text)' },
  '&:hover svg': { transform: 'translateX(4px)' },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    '& svg': { transition: 'none' },
    '&:hover svg': { transform: 'none' },
  },
} as const;

export default NotFound;
