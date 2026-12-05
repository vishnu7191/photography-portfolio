/**
 * Route-loading placeholder.
 *
 * Deliberately almost invisible: a lazily loaded route chunk arrives within a
 * few frames, and a spinner would read as slowness on a site whose premise is
 * that photographs appear immediately.
 *
 * The height is not cosmetic. It reserves a full viewport so the footer starts
 * below the fold while the chunk loads; without it the footer renders high on
 * the page and then drops once the route mounts, which is a large and entirely
 * avoidable layout shift.
 */

import { Box } from '@mui/material';

export function PageFallback() {
  return (
    // Still a <main id="main">, so the skip link always has a target.
    <Box
      component="main"
      id="main"
      tabIndex={-1}
      aria-live="polite"
      aria-busy="true"
      sx={{
        flex: 1,
        outline: 'none',
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        backgroundColor: 'var(--kc-ivory)',
      }}
    >
      <Box className="kc-visually-hidden">Loading</Box>
    </Box>
  );
}

export default PageFallback;
