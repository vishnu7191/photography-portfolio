/**
 * A single collection.
 *
 * Opens on the collection's cover photograph at full bleed, then runs the rest
 * of the body of work through the same adaptive gallery. Previous/next links
 * at the foot keep the collections browsable without returning to Work.
 */

import { useCallback, useMemo } from 'react';
import { Box } from '@mui/material';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { EditorialGallery } from '../components/gallery/EditorialGallery';
import { PhotoImage } from '../components/common/PhotoImage';
import { suppressFocusScroll } from '../utils/focus';
import { SectionLabel } from '../components/common/SectionLabel';
import { BackLink } from '../components/navigation/BackLink';
import { cappedWidth } from '../components/gallery/layout';
import { PageTransition } from '../components/common/PageTransition';
import { useLightbox } from '../features/lightbox/useLightbox';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { categoryLabel, collections, getCollection } from '../data/gallery';
import { routes } from '../constants/navigation';
import { revealUp } from '../components/animations/variants';

export function CollectionDetail() {
  const { slug } = useParams<{ slug: string }>();
  const collection = slug ? getCollection(slug) : undefined;
  const { open } = useLightbox();

  useDocumentMeta({
    title: collection ? collection.title : 'Collection',
    description: collection
      ? `${collection.title} — a ${categoryLabel(collection.category).toLowerCase()} collection of ${collection.count} photographs by Kalyan Chakaravarthi, exploring lighting, composition, styling and expression.`
      : undefined,
    image: collection?.cover.fallbackSrc,
  });

  // The cover leads the page, the remaining work follows in curated order.
  // The viewer is given exactly this sequence so previous/next always match
  // what the visitor sees, wherever the cover sits in the collection.
  const rest = useMemo(
    () => (collection ? collection.photographs.filter((p) => p.id !== collection.cover.id) : []),
    [collection],
  );
  const viewerOrder = useMemo(
    () => (collection ? [collection.cover, ...rest] : []),
    [collection, rest],
  );

  const handleSelect = useCallback(
    (index: number, trigger: HTMLElement | null) => open(viewerOrder, index + 1, trigger),
    [open, viewerOrder],
  );

  const handleCoverSelect = useCallback(
    (event: React.MouseEvent<HTMLElement>) => open(viewerOrder, 0, event.currentTarget),
    [open, viewerOrder],
  );

  if (!collection) {
    return <Navigate to={routes.work} replace />;
  }

  const position = collections.findIndex((c) => c.slug === collection.slug);
  const previous = position > 0 ? collections[position - 1] : null;
  const next = position < collections.length - 1 ? collections[position + 1] : null;

  return (
    <PageTransition>
      {/* Cover */}
      <Box
        component="section"
        sx={{
          maxWidth: 'var(--kc-max-width)',
          mx: 'auto',
          px: 'var(--kc-gutter)',
          pt: 'calc(var(--kc-header-clearance) + 1.5rem)',
        }}
      >
        <Box sx={{ mb: { xs: 2, lg: 2.5 } }}>
          <BackLink to={routes.work} label="All work" />
        </Box>

        <Box
          component={motion.header}
          variants={revealUp}
          initial="hidden"
          animate="visible"
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 2,
            mb: { xs: 3, lg: 4.5 },
          }}
        >
          <Box>
            <SectionLabel>{categoryLabel(collection.category)}</SectionLabel>
            <Box component="h1" sx={{ typography: 'h1', mt: 2 }}>
              {collection.title}
            </Box>
          </Box>
          <Box sx={{ typography: 'label', color: 'text.secondary', pb: 1 }}>
            {String(collection.count).padStart(2, '0')} photographs
          </Box>
        </Box>

        <Box
          component={motion.button}
          type="button"
          onClick={handleCoverSelect}
          aria-label={`Open photograph: ${collection.cover.alt}`}

          onMouseDown={suppressFocusScroll}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.5 } }}
          sx={{
            display: 'block',
            // Sized from viewport height at the photograph's own ratio. A
            // fixed 16:9 cover crop looked editorial on paper but took a thin
            // horizontal slice out of a portrait and cut the subject's head
            // off — exactly what this site must never do.
            width: cappedWidth(collection.cover.aspectRatio, 0.62, 760),
            maxWidth: '100%',
            mx: 'auto',
            p: 0,
            border: 0,
            background: 'none',
            cursor: 'zoom-in',
          }}
        >
          <PhotoImage
            photo={collection.cover}
            priority
            fit="cover"
            sizes="(max-width: 767px) calc(100vw - 2 * var(--kc-gutter)), 760px"
          />
        </Box>
      </Box>

      {/* The rest of the body of work */}
      {rest.length > 0 ? (
        <Box
          component="section"
          aria-label={`${collection.title} photographs`}
          sx={{
            maxWidth: 'var(--kc-max-width)',
            mx: 'auto',
            px: 'var(--kc-gutter)',
            pt: 'var(--kc-section-tight)',
          }}
        >
          <EditorialGallery
            photographs={rest}
            onSelect={handleSelect}
            priorityCount={2}
            showCaptions
          />
        </Box>
      ) : null}

      {/* Previous / next collection */}
      <Box
        component="nav"
        aria-label="Collection navigation"
        sx={{
          maxWidth: 'var(--kc-max-width)',
          mx: 'auto',
          px: 'var(--kc-gutter)',
          py: 'var(--kc-section)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mt: 'var(--kc-section-tight)',
          borderTop: '1px solid var(--kc-warm-grey)',
        }}
      >
        {previous ? (
          <CollectionLink collection={previous} direction="previous" />
        ) : (
          <Box component={Link} to={routes.work} sx={navSx}>
            <ArrowLeft size={15} strokeWidth={1.4} aria-hidden="true" />
            All work
          </Box>
        )}

        {next ? (
          <CollectionLink collection={next} direction="next" />
        ) : (
          <Box component={Link} to={routes.work} sx={{ ...navSx, textAlign: 'right' }}>
            All work
            <ArrowRight size={15} strokeWidth={1.4} aria-hidden="true" />
          </Box>
        )}
      </Box>
    </PageTransition>
  );
}

const navSx = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 1.25,
  typography: 'nav',
  color: 'text.secondary',
  transition: 'color var(--kc-duration-hover) var(--kc-ease)',
  '& svg': { transition: 'transform var(--kc-duration-nav) var(--kc-ease)' },
  '&:hover': { color: 'var(--kc-black)' },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    '& svg': { transition: 'none' },
  },
} as const;

function CollectionLink({
  collection,
  direction,
}: {
  collection: { slug: string; title: string };
  direction: 'previous' | 'next';
}) {
  const isNext = direction === 'next';
  return (
    <Box
      component={Link}
      to={routes.collection(collection.slug)}
      sx={{
        ...navSx,
        textAlign: isNext ? 'right' : 'left',
        '@media (hover: hover) and (pointer: fine)': {
          '&:hover svg': { transform: `translateX(${isNext ? 5 : -5}px)` },
        },
      }}
    >
      {!isNext ? <ArrowLeft size={15} strokeWidth={1.4} aria-hidden="true" /> : null}
      <Box component="span">
        <Box
          component="span"
          sx={{ display: 'block', typography: 'caption', color: 'text.secondary' }}
        >
          {isNext ? 'Next' : 'Previous'}
        </Box>
        <Box
          component="span"
          sx={{
            display: 'block',
            typography: 'h4',
            fontFamily: 'var(--kc-font-heading)',
            color: 'var(--kc-black)',
          }}
        >
          {collection.title}
        </Box>
      </Box>
      {isNext ? <ArrowRight size={15} strokeWidth={1.4} aria-hidden="true" /> : null}
    </Box>
  );
}

export default CollectionDetail;
