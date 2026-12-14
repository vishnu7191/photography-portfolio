/**
 * Homepage — the photographs are the page.
 *
 * Composition, top to bottom:
 *
 *  1. Cinematic hero. The photograph, whole and uncropped, sitting in a field
 *     built from the master's own measured light so there is no pasted-on
 *     rectangle, with the three disciplines set across it at display size and
 *     the name signed at the foot.
 *  2. A continuously sliding strip. It drifts on its own, pauses under a
 *     pointer, and stops entirely under reduced motion. It carries the
 *     opening run of the portfolio rather than the whole library: every
 *     photograph that scrolls into the strip is one the browser then has to
 *     fetch, so a strip of everything turns the landing page into a slow
 *     download of the entire gallery for a visitor who simply sits still.
 *
 * That is the whole page. It previously carried two more sections — a
 * three-portrait composition and a "Selected work" carousel — and both were
 * removed on request. The landing page is now an invitation rather than a
 * second gallery: one photograph at full height, a moving glimpse of the
 * sequence, and the one link into the portfolio that the hero already
 * carries. Anything that wants to show more work belongs on the portfolio
 * page, where the whole library is laid out in order.
 */

import { useCallback, useMemo } from 'react';
import { Box } from '@mui/material';
import { CinematicHero } from '../components/gallery/CinematicHero';
import { AutoMarquee } from '../components/gallery/AutoMarquee';
import { PageTransition } from '../components/common/PageTransition';
import { useLightbox } from '../features/lightbox/useLightbox';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { heroPhotograph, photographs } from '../data/gallery';
import { site } from '../config/site';

/**
 * How much of the sequence the sliding strip carries. Enough that it never
 * looks like a short loop, few enough that sitting on the landing page does
 * not quietly download the whole gallery.
 */
const MARQUEE_COUNT = 14;

export function Home() {
  const { open } = useLightbox();

  useDocumentMeta({ title: site.seo.title, description: site.seo.description });

  const openAll = useCallback(
    (index: number, trigger: HTMLElement | null) => open(photographs, index, trigger),
    [open],
  );

  // The strip shows the opening run of the sequence; indices therefore line up
  // with `photographs`, so opening one still lands in the full portfolio and
  // previous/next walk everything.
  const marquee = useMemo(() => photographs.slice(0, MARQUEE_COUNT), []);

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
          // The strip is the last thing on the page now, so it carries a
          // little more room beneath it than it did when another section
          // followed immediately.
          pt: { xs: 4, lg: 6 },
          pb: { xs: 5, lg: 8 },
          borderTop: '1px solid var(--kc-dark-border)',
        }}
      >
        <AutoMarquee photographs={marquee} onSelect={openAll} speed={72} />
      </Box>
    </PageTransition>
  );
}

export default Home;
