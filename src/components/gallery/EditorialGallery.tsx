/**
 * Adaptive editorial gallery.
 *
 * Renders the justified rows produced by ./layout.ts. Portrait, square,
 * landscape and panoramic photographs sit together naturally: every row fills
 * the width at one shared height, every photograph keeps its own ratio, and
 * nothing is stretched, distorted or force-cropped.
 *
 * Adding photographs of any new orientation requires no change here — the
 * layout engine derives everything from the generated aspect ratios.
 */

import { memo, useCallback, useMemo, useRef } from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { motion } from 'motion/react';
import type { Photograph } from '../../types/photography';
import { PhotoImage } from '../common/PhotoImage';
import { suppressFocusScroll } from '../../utils/focus';
import { revealImage, revealViewport } from '../animations/variants';
import { buildRows, sizesFor } from './layout';

export interface EditorialGalleryProps {
  photographs: readonly Photograph[];
  onSelect: (index: number, trigger: HTMLElement | null) => void;
  /** How many leading photographs load eagerly. */
  priorityCount?: number;
  /** Shows the short caption beneath each photograph. */
  showCaptions?: boolean;
}

const GalleryTile = memo(function GalleryTile({
  photo,
  index,
  fraction,
  priority,
  showCaption,
  onSelect,
}: {
  photo: Photograph;
  index: number;
  fraction: number;
  priority: boolean;
  showCaption: boolean;
  onSelect: EditorialGalleryProps['onSelect'];
}) {
  const ref = useRef<HTMLButtonElement | null>(null);

  const handleClick = useCallback(() => {
    onSelect(index, ref.current);
  }, [index, onSelect]);

  return (
    <Box
      component={motion.li}
      variants={revealImage}
      initial="hidden"
      whileInView="visible"
      viewport={revealViewport}
      sx={{
        // flex-grow proportional to the ratio is what equalises row heights.
        // The row's share, not the raw aspect ratio. CSS only distributes the
        // whole of the free space when the flex-grow factors sum to at least
        // 1 — below that it hands out `grow x free` and leaves the remainder
        // empty. A single 2:3 portrait in a one-column row sums to 0.667, so
        // it filled only two thirds of the width. The fractions always sum to
        // exactly 1, so every row fills, whatever it contains.
        flexGrow: fraction,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 0,
        listStyle: 'none',
      }}
    >
      <Box
        component="button"
        type="button"
        ref={ref}
        onClick={handleClick}
        onMouseDown={suppressFocusScroll}
        aria-label={`Open photograph: ${photo.alt}`}
        sx={{
          display: 'block',
          width: '100%',
          p: 0,
          border: 0,
          background: 'none',
          textAlign: 'left',
          borderRadius: 0,
          cursor: 'zoom-in',
          '& .kc-tile-frame': { overflow: 'hidden' },
          '& .kc-tile-image': { transition: 'transform 620ms var(--kc-ease)' },
          '@media (hover: hover) and (pointer: fine)': {
            '&:hover .kc-tile-image': { transform: 'scale(1.025)' },
            '&:hover .kc-tile-caption': { color: 'var(--kc-black)' },
          },
          '@media (prefers-reduced-motion: reduce)': {
            '& .kc-tile-image': { transition: 'none' },
            '&:hover .kc-tile-image': { transform: 'none' },
          },
        }}
      >
        <Box className="kc-tile-frame">
          <PhotoImage
            photo={photo}
            sizes={sizesFor(fraction)}
            priority={priority}
            className="kc-tile-image"
            fit="cover"
          />
        </Box>

        {showCaption && photo.caption ? (
          <Box
            className="kc-tile-caption"
            sx={{
              mt: 1.25,
              typography: 'label',
              color: 'text.secondary',
              transition: 'color 250ms var(--kc-ease)',
            }}
          >
            {photo.caption}
          </Box>
        ) : null}
      </Box>
    </Box>
  );
});

export function EditorialGallery({
  photographs,
  onSelect,
  priorityCount = 2,
  showCaptions = false,
}: EditorialGalleryProps) {
  const theme = useTheme();

  // One listener per breakpoint boundary; MUI dedupes identical queries.
  const isSm = useMediaQuery(theme.breakpoints.up('sm'));
  const isLg = useMediaQuery(theme.breakpoints.up('lg'));
  const isXxl = useMediaQuery(theme.breakpoints.up('xxl'));

  const columns = isXxl ? 4 : isLg ? 3 : isSm ? 2 : 1;

  // Rows carry each photograph's index in the flat list, so the viewer opens
  // at exactly the photograph that was clicked.
  const rows = useMemo(() => buildRows(photographs, columns), [photographs, columns]);

  return (
    <Box
      component="ul"
      data-testid="gallery"
      sx={{ display: 'grid', gap: 'var(--kc-gallery-gap)', m: 0, p: 0 }}
    >
      {rows.map((row, rowIndex) => {
        const { startIndex } = row;

        return (
          <Box
            component="li"
            key={`row-${rowIndex}-${row.items[0].id}`}
            data-testid="gallery-row"
            sx={{ listStyle: 'none' }}
          >
            <Box
              component="ul"
              sx={{
                display: 'flex',
                gap: 'var(--kc-gallery-gap)',
                alignItems: 'flex-start',
                m: 0,
                p: 0,
              }}
            >
              {row.items.map((photo, i) => (
                <GalleryTile
                  key={photo.id}
                  photo={photo}
                  index={startIndex + i}
                  fraction={row.fractions[i]}
                  priority={startIndex + i < priorityCount}
                  showCaption={showCaptions}
                  onSelect={onSelect}
                />
              ))}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

export default EditorialGallery;
