/**
 * The single way a photograph is rendered anywhere on the site.
 *
 * Responsibilities:
 *  - AVIF -> WebP -> JPEG negotiation via <picture>
 *  - srcset/sizes so the browser downloads exactly one appropriately sized file
 *  - explicit width/height so the box is reserved before bytes arrive (no CLS)
 *  - an inline ~20px placeholder behind the photograph while it decodes,
 *    under the site's glass loading sheen, so a slow connection shows the
 *    same material as every other loading state rather than a blurred smear
 *  - natural aspect ratio by default; cropping only when explicitly configured
 *
 * Photographs are never stretched: `object-fit` is `contain` for full-image
 * presentation and `cover` only when `presentation: 'cropped'` is set on the
 * photograph's curated metadata.
 */

import { useState } from 'react';
import { Box, type SxProps, type Theme } from '@mui/material';
import type { Photograph } from '../../types/photography';
import { durationS } from '../../theme/tokens';
import { GlassSkeleton } from './GlassSkeleton';

export interface PhotoImageProps {
  photo: Photograph;
  /** The `sizes` attribute. Must describe the real rendered width. */
  sizes: string;
  /** The first meaningful photograph on a page should set this. */
  priority?: boolean;
  /** Overrides the photograph's own presentation mode. */
  fit?: 'contain' | 'cover';
  /** Applied to the wrapper. The wrapper owns the aspect ratio. */
  sx?: SxProps<Theme>;
  /** Replaces the wrapper's aspect ratio; defaults to the photograph's own. */
  aspectRatio?: number | string;
  className?: string;
  /** Rendered above the photograph, inside the wrapper. */
  overlay?: React.ReactNode;
}

export function PhotoImage({
  photo,
  sizes,
  priority = false,
  fit,
  sx,
  aspectRatio,
  className,
  overlay,
}: PhotoImageProps) {
  const [loaded, setLoaded] = useState(false);

  const objectFit = fit ?? (photo.presentation === 'cropped' ? 'cover' : 'contain');
  const objectPosition =
    objectFit === 'cover'
      ? `${((photo.focalX ?? 0.5) * 100).toFixed(0)}% ${((photo.focalY ?? 0.5) * 100).toFixed(0)}%`
      : 'center';

  return (
    <Box
      className={className}
      sx={[
        {
          position: 'relative',
          overflow: 'hidden',
          aspectRatio: aspectRatio ?? `${photo.width} / ${photo.height}`,
          backgroundColor: 'var(--kc-warm-grey)',
          backgroundImage: `url("${photo.placeholder}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderRadius: 0,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <picture>
        <source type="image/avif" srcSet={photo.srcSet.avif} sizes={sizes} />
        <source type="image/webp" srcSet={photo.srcSet.webp} sizes={sizes} />
        <Box
          component="img"
          src={photo.fallbackSrc}
          srcSet={photo.srcSet.jpeg}
          sizes={sizes}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          // `fetchPriority` tells the browser the hero is the LCP candidate.
          fetchPriority={priority ? 'high' : 'auto'}
          draggable={false}
          onLoad={() => setLoaded(true)}
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit,
            objectPosition,
            opacity: loaded ? 1 : 0,
            transition: `opacity ${durationS.reveal}s var(--kc-ease-entrance)`,
            '@media (prefers-reduced-motion: reduce)': { transition: 'none', opacity: 1 },
          }}
        />
      </picture>
      {/*
        The loading state. It sits above the blurred placeholder and below
        nothing else, and it is unmounted the moment the file decodes — a
        sheen that keeps running over a photograph that has arrived is exactly
        the "motion without purpose" this design forbids.
      */}
      {loaded ? null : (
        <GlassSkeleton sx={{ position: 'absolute', inset: 0, border: 0, backdropFilter: 'none' }} />
      )}
      {overlay}
    </Box>
  );
}

export default PhotoImage;
