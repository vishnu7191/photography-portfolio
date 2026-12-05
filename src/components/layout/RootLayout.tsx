/**
 * Application shell: skip link, header, routed page, footer.
 *
 * Owns the smooth-scroll engine and scroll restoration so there is exactly
 * one of each for the whole application.
 */

import { Suspense } from 'react';
import { Box } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { useSmoothScroll } from '../../hooks/useSmoothScroll';
import { useScrollRestoration } from '../../hooks/useScrollRestoration';
import { PageFallback } from '../common/PageFallback';
import { routes } from '../../constants/navigation';

export function RootLayout() {
  const { pathname } = useLocation();
  useSmoothScroll();
  useScrollRestoration();

  return (
    <>
      <Box component="a" href="#main" className="kc-skip-link">
        Skip to photography
      </Box>

      {/* Only the homepage opens on a full-screen dark photograph. */}
      <Header onDarkHero={pathname === routes.home} />

      {/*
        The footer sits inside the Suspense boundary on purpose. With it
        outside, a route whose chunk is still downloading leaves a short page
        with the footer near the top; anyone who scrolls in that window sees it
        shoved far down the moment the route mounts, which is a large layout
        shift and looks broken. Suspended routes now show the placeholder
        alone, and the footer arrives with the content it belongs to.
      */}
      <Suspense fallback={<PageFallback />}>
        <Box component="main" id="main" tabIndex={-1} sx={{ flex: 1, outline: 'none' }}>
          <Outlet />
        </Box>
        <Footer />
      </Suspense>
    </>
  );
}

export default RootLayout;
