/**
 * Image optimization configuration.
 *
 * Single source of truth for the build-time photography pipeline.
 * Adjust values here rather than inside optimize-images.mjs.
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const ROOT = path.resolve(here, '..', '..');

/** Master photographs. Never written to, never deployed. */
export const SOURCE_DIR = path.join(ROOT, 'assets-source', 'originals');

/** Web delivery assets, served from /images/optimized/... */
export const OUTPUT_DIR = path.join(ROOT, 'public', 'images', 'optimized');

/** Generated, machine-owned technical manifest. */
export const MANIFEST_FILE = path.join(ROOT, 'src', 'data', 'generated', 'image-manifest.ts');

/** Human-readable optimization report. */
export const REPORT_FILE = path.join(ROOT, 'doc', 'IMAGE_OPTIMIZATION_REPORT.md');

/** Public URL prefix the browser uses for optimized assets. */
export const PUBLIC_PREFIX = '/images/optimized';

export const SUPPORTED_INPUT = /\.(jpe?g|png|tiff?|webp|avif)$/i;

/**
 * Candidate responsive widths. A variant is only produced when the width is
 * <= the original width (photographs are never upscaled).
 */
export const WIDTHS = [320, 480, 640, 768, 960, 1280, 1600, 1920, 2560];

/**
 * Portrait photographs are height-constrained on screen: a 1920px-wide
 * portrait is already ~2880px tall, which covers 4K viewing. The 2560px tier
 * is therefore reserved for square / landscape / panoramic photographs.
 */
export const MAX_WIDTH_PORTRAIT = 1920;
export const MAX_WIDTH_WIDE = 2560;

/**
 * Encoder settings. AVIF and WebP are the delivery formats; JPEG remains as a
 * universal fallback. Quality values were chosen by visual comparison against
 * the masters (see doc/IMAGE_OPTIMIZATION.md).
 */
export const FORMATS = [
  {
    id: 'avif',
    ext: 'avif',
    mime: 'image/avif',
    options: { quality: 58, effort: 6, chromaSubsampling: '4:4:4' },
  },
  {
    id: 'webp',
    ext: 'webp',
    mime: 'image/webp',
    options: { quality: 80, effort: 6, smartSubsample: true },
  },
  {
    id: 'jpeg',
    ext: 'jpg',
    mime: 'image/jpeg',
    options: { quality: 84, mozjpeg: true, chromaSubsampling: '4:4:4', progressive: true },
  },
];

/** Low-quality image placeholder used to prevent layout shift / flashes. */
export const PLACEHOLDER = { width: 20, quality: 45 };

/** Lanczos3 resize keeps fabric texture and hair detail crisp. */
export const RESIZE_OPTIONS = { kernel: 'lanczos3', fit: 'inside', withoutEnlargement: true };

/** Orientation classification thresholds based on width / height. */
export const ORIENTATION_THRESHOLDS = {
  panoramic: 2.0,
  landscape: 1.15,
  square: 0.87,
};
