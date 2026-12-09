/**
 * Fashion & Portrait — the full portfolio, on one page.
 *
 * There is no category filter and no division into sections. The whole
 * library runs as a single justified sequence under one heading, so the page
 * reads as a continuous body of work rather than as a set of tabs over it.
 *
 * The route is still `/work`: the words on the page changed, the published
 * address did not.
 */

import { useCallback } from 'react';
import { Box } from '@mui/material';
import { motion } from 'motion/react';
import { EditorialGallery } from '../components/gallery/EditorialGallery';
import { SectionLabel } from '../components/common/SectionLabel';
import { PageTransition } from '../components/common/PageTransition';
import { useLightbox } from '../features/lightbox/useLightbox';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { photographs } from '../data/gallery';
import { workLabel } from '../constants/navigation';
import { revealUp, revealViewport } from '../components/animations/variants';

export function Work() {
  const { open } = useLightbox();

  useDocumentMeta({
    title: workLabel,
    description:
      'The complete portfolio — fashion and portrait photography by Kalyan Chakaravarthi.',
  });

  const handleSelect = useCallback(
    (index: number, trigger: HTMLElement | null) => open(photographs, index, trigger),
    [open],
  );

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
          component={motion.header}
          variants={revealUp}
          initial="hidden"
          whileInView="visible"
          viewport={revealViewport}
          sx={{ mb: { xs: 3.5, lg: 5 } }}
        >
          <SectionLabel>Portfolio</SectionLabel>
          <Box component="h1" sx={{ typography: 'h1', mt: 2 }}>
            {workLabel}
          </Box>
        </Box>

        <EditorialGallery photographs={photographs} onSelect={handleSelect} priorityCount={3} />
      </Box>
    </PageTransition>
  );
}

export default Work;
