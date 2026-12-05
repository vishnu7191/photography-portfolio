/**
 * Work — the full portfolio.
 *
 * All Work by default, with minimal category filtering. Filtering is a
 * client-side transition only: no route change, no scroll jump, and the
 * lightbox always receives the currently filtered set so previous/next match
 * what is on screen.
 */

import { useCallback, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { AnimatePresence, motion } from 'motion/react';
import { EditorialGallery } from '../components/gallery/EditorialGallery';
import { CategoryFilterRow } from '../components/gallery/CategoryFilterRow';
import { SectionLabel } from '../components/common/SectionLabel';
import { PageTransition } from '../components/common/PageTransition';
import { useLightbox } from '../features/lightbox/useLightbox';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { categoryFilters, filterByCategory, photographs } from '../data/gallery';
import type { PhotographyCategory } from '../types/photography';
import { revealUp, revealViewport, transitions } from '../components/animations/variants';

export function Work() {
  const [active, setActive] = useState<PhotographyCategory | 'all'>('all');
  const { open } = useLightbox();

  useDocumentMeta({
    title: 'Work',
    description:
      'The complete portfolio — fashion, editorial, portrait and commercial photography by Kalyan Chakaravarthi.',
  });

  const visible = useMemo(() => filterByCategory(photographs, active), [active]);

  const handleSelect = useCallback(
    (index: number, trigger: HTMLElement | null) => open(visible, index, trigger),
    [open, visible],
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
            Work
          </Box>
        </Box>

        <CategoryFilterRow filters={categoryFilters} active={active} onChange={setActive} />

        <Box aria-live="polite" className="kc-visually-hidden">
          Showing {visible.length} photographs
          {active === 'all' ? '' : ` in ${active}`}.
        </Box>

        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: transitions.nav }}
            exit={{ opacity: 0, transition: transitions.hover }}
          >
            {visible.length > 0 ? (
              <EditorialGallery photographs={visible} onSelect={handleSelect} priorityCount={3} />
            ) : (
              <Box sx={{ py: 10, textAlign: 'center', color: 'text.secondary' }}>
                No photographs in this category yet.
              </Box>
            )}
          </motion.div>
        </AnimatePresence>
      </Box>
    </PageTransition>
  );
}

export default Work;
