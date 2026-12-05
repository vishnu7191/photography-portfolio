#!/usr/bin/env node
/**
 * Build-time photography optimization pipeline.
 *
 *   node scripts/image-optimization/optimize-images.mjs [--force] [--quiet]
 *
 * Reads the untouched master photographs from assets-source/originals,
 * produces responsive AVIF / WebP / JPEG variants in public/images/optimized,
 * writes a type-safe technical manifest and a markdown optimization report.
 *
 * The script is idempotent: existing variants are skipped unless --force is
 * passed. Dropping new photographs into the source folder and re-running is
 * the entire "add a photograph" workflow.
 */

import sharp from 'sharp';
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import {
  FORMATS,
  MANIFEST_FILE,
  MAX_WIDTH_PORTRAIT,
  MAX_WIDTH_WIDE,
  ORIENTATION_THRESHOLDS,
  OUTPUT_DIR,
  PLACEHOLDER,
  PUBLIC_PREFIX,
  REPORT_FILE,
  RESIZE_OPTIONS,
  SOURCE_DIR,
  SUPPORTED_INPUT,
  WIDTHS,
} from './config.mjs';

const args = new Set(process.argv.slice(2));
const FORCE = args.has('--force');
const QUIET = args.has('--quiet');

const log = (...a) => {
  if (!QUIET) console.log(...a);
};

/** `0Y8A1174 copy.jpg` -> `0y8a1174`. Stable, URL-safe, human readable. */
function slugify(filename) {
  return path
    .parse(filename)
    .name.replace(/\.(jpe?g|png|tiff?)$/i, '')
    .replace(/\bcopy\b/gi, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function classifyOrientation(width, height) {
  const ratio = width / height;
  if (ratio >= ORIENTATION_THRESHOLDS.panoramic) return 'panoramic';
  if (ratio > ORIENTATION_THRESHOLDS.landscape) return 'landscape';
  if (ratio < ORIENTATION_THRESHOLDS.square) return 'portrait';
  return 'square';
}

/** Nearest common photographic ratio. Used as a layout hint only. */
function describeRatio(width, height) {
  const known = [
    ['2:3', 2 / 3],
    ['3:4', 3 / 4],
    ['4:5', 4 / 5],
    ['1:1', 1],
    ['4:3', 4 / 3],
    ['3:2', 3 / 2],
    ['16:9', 16 / 9],
    ['21:9', 21 / 9],
  ];
  const ratio = width / height;
  let best = known[0];
  let bestDelta = Infinity;
  for (const entry of known) {
    const delta = Math.abs(entry[1] - ratio);
    if (delta < bestDelta) {
      bestDelta = delta;
      best = entry;
    }
  }
  return { nearest: best[0], exact: Number(ratio.toFixed(5)) };
}

function widthsFor(originalWidth, orientation) {
  const cap = orientation === 'portrait' ? MAX_WIDTH_PORTRAIT : MAX_WIDTH_WIDE;
  const limit = Math.min(originalWidth, cap);
  const usable = WIDTHS.filter((w) => w <= limit);
  // Masters smaller than the first tier still need one variant.
  if (usable.length === 0) usable.push(originalWidth);
  // Keep the native width when the master sits between two tiers.
  const largestTier = WIDTHS[WIDTHS.length - 1];
  if (originalWidth < Math.min(cap, largestTier) && !usable.includes(originalWidth)) {
    usable.push(originalWidth);
  }
  return [...new Set(usable)].sort((a, b) => a - b);
}

const bytes = (n) => {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
};

async function sizeOf(file) {
  try {
    return (await stat(file)).size;
  } catch {
    return 0;
  }
}

async function buildPlaceholder(pipeline) {
  const buf = await pipeline
    .clone()
    .resize({ width: PLACEHOLDER.width, kernel: 'lanczos3' })
    .webp({ quality: PLACEHOLDER.quality })
    .toBuffer();
  return `data:image/webp;base64,${buf.toString('base64')}`;
}

async function processImage(filename) {
  const sourcePath = path.join(SOURCE_DIR, filename);
  const originalSize = await sizeOf(sourcePath);
  const slug = slugify(filename);
  const targetDir = path.join(OUTPUT_DIR, slug);
  await mkdir(targetDir, { recursive: true });

  const sourceMeta = await sharp(sourcePath, { failOn: 'error' }).metadata();

  // `.rotate()` applies EXIF orientation then discards it; `.keepIccProfile` is
  // deliberately not used, so no EXIF/GPS reaches the public variants.
  const makeBase = () => sharp(sourcePath).rotate().toColourspace('srgb');

  const rotated = await makeBase().metadata();
  const width = rotated.width;
  const height = rotated.height;
  const orientation = classifyOrientation(width, height);
  const ratio = describeRatio(width, height);
  const targetWidths = widthsFor(width, orientation);

  const variants = [];
  const notes = [];
  let optimizedTotal = 0;
  let generated = 0;
  let skipped = 0;

  for (const format of FORMATS) {
    for (const w of targetWidths) {
      const outName = `${slug}-${w}.${format.ext}`;
      const outPath = path.join(targetDir, outName);

      if (!existsSync(outPath) || FORCE) {
        await makeBase()
          .resize({ width: w, ...RESIZE_OPTIONS })
          [format.id](format.options)
          .toFile(outPath);
        generated += 1;
      } else {
        skipped += 1;
      }

      const size = await sizeOf(outPath);
      optimizedTotal += size;
      variants.push({
        format: format.id,
        mime: format.mime,
        width: w,
        height: Math.round((w / width) * height),
        bytes: size,
        src: `${PUBLIC_PREFIX}/${slug}/${outName}`,
      });
    }
  }

  const placeholder = await buildPlaceholder(makeBase());

  if (width < 1280) {
    notes.push(
      `Master resolution is only ${width}x${height}px; largest variant is ${Math.max(
        ...targetWidths,
      )}px. Never upscaled.`,
    );
  }
  if (sourceMeta.space && sourceMeta.space !== 'srgb') {
    notes.push(`Converted from ${sourceMeta.space} to sRGB for web delivery.`);
  }
  if (orientation === 'portrait') {
    notes.push(
      'Portrait master: 2560px tier intentionally skipped (height-constrained on screen).',
    );
  }

  const largestAvif = Math.max(
    0,
    ...variants.filter((v) => v.format === 'avif').map((v) => v.bytes),
  );

  return {
    id: slug,
    originalFile: filename,
    originalWidth: width,
    originalHeight: height,
    originalBytes: originalSize,
    orientation,
    aspectRatio: ratio.exact,
    aspectRatioLabel: ratio.nearest,
    placeholder,
    widths: targetWidths,
    variants,
    stats: {
      optimizedTotal,
      largestAvif,
      generated,
      skipped,
      compression: originalSize ? 1 - largestAvif / originalSize : 0,
    },
    notes,
  };
}

function manifestEntry(image) {
  const srcSetFor = (fmt) =>
    image.variants
      .filter((v) => v.format === fmt)
      .sort((a, b) => a.width - b.width)
      .map((v) => `${v.src} ${v.width}w`)
      .join(', ');

  const sorted = (fmt) =>
    image.variants.filter((v) => v.format === fmt).sort((a, b) => a.width - b.width);

  const jpegs = sorted('jpeg');
  const largestJpeg = jpegs[jpegs.length - 1];
  const smallestJpeg = jpegs[0];

  const lightboxFor = (fmt) => {
    const list = sorted(fmt);
    const pick = list[list.length - 1];
    return pick
      ? { src: pick.src, width: pick.width, height: pick.height, bytes: pick.bytes }
      : null;
  };

  return {
    id: image.id,
    originalFile: image.originalFile,
    width: image.originalWidth,
    height: image.originalHeight,
    aspectRatio: image.aspectRatio,
    aspectRatioLabel: image.aspectRatioLabel,
    orientation: image.orientation,
    placeholder: image.placeholder,
    widths: image.widths,
    srcSet: {
      avif: srcSetFor('avif'),
      webp: srcSetFor('webp'),
      jpeg: srcSetFor('jpeg'),
    },
    fallbackSrc: largestJpeg ? largestJpeg.src : '',
    thumbnailSrc: smallestJpeg ? smallestJpeg.src : '',
    lightbox: {
      avif: lightboxFor('avif'),
      webp: lightboxFor('webp'),
      jpeg: lightboxFor('jpeg'),
    },
    bytes: {
      original: image.originalBytes,
      optimizedTotal: image.stats.optimizedTotal,
      largestAvif: image.stats.largestAvif,
    },
  };
}

async function writeManifest(images) {
  const entries = images.map(manifestEntry);
  const lines = [
    '/**',
    ' * AUTO-GENERATED by scripts/image-optimization/optimize-images.mjs',
    ' * Do not edit by hand. Run `npm run images:optimize` to regenerate.',
    ' *',
    ' * Technical photography metadata only. Artistic metadata (category,',
    ' * collection, alt text, ordering) lives in src/data/photographs.ts.',
    ' */',
    '',
    "import type { GeneratedImage } from '../../types/photography';",
    '',
    `export const generatedImages: readonly GeneratedImage[] = ${JSON.stringify(entries, null, 2)};`,
    '',
    'export const generatedImageIds = generatedImages.map((image) => image.id);',
    '',
  ];
  await mkdir(path.dirname(MANIFEST_FILE), { recursive: true });
  await writeFile(MANIFEST_FILE, lines.join('\n'), 'utf8');
}

async function writeReport(images) {
  const totalOriginal = images.reduce((sum, i) => sum + i.originalBytes, 0);
  const totalOptimized = images.reduce((sum, i) => sum + i.stats.optimizedTotal, 0);
  const totalDelivered = images.reduce((sum, i) => sum + i.stats.largestAvif, 0);
  const variantCount = images.reduce((sum, i) => sum + i.variants.length, 0);

  const rows = images
    .map((i) => {
      const avif = i.variants.filter((v) => v.format === 'avif').sort((a, b) => b.width - a.width);
      const largest = avif[0];
      const noteText = i.notes.length ? i.notes.join(' ') : 'None.';
      return `| \`${i.originalFile}\` | ${i.originalWidth}x${i.originalHeight} | ${bytes(i.originalBytes)} | ${i.orientation} (${i.aspectRatioLabel}) | AVIF / WebP / JPEG | ${largest.width}x${largest.height} | ${bytes(largest.bytes)} | ${(i.stats.compression * 100).toFixed(1)}% | ${i.variants.length} | ${noteText} |`;
    })
    .join('\n');

  const perImageDetail = images
    .map((i) => {
      const head = [
        `### \`${i.originalFile}\` → \`${i.id}\``,
        '',
        `Master ${i.originalWidth}x${i.originalHeight} (${i.aspectRatioLabel}, ${i.orientation}), ${bytes(i.originalBytes)}.`,
        '',
        '| Width | AVIF | WebP | JPEG |',
        '|---|---|---|---|',
      ].join('\n');
      const body = i.widths
        .map((w) => {
          const pick = (fmt) => i.variants.find((v) => v.format === fmt && v.width === w);
          return `| ${w}px | ${bytes(pick('avif').bytes)} | ${bytes(pick('webp').bytes)} | ${bytes(pick('jpeg').bytes)} |`;
        })
        .join('\n');
      return `${head}\n${body}\n`;
    })
    .join('\n');

  const content = `# Image Optimization Report

Generated ${new Date().toISOString()} by \`scripts/image-optimization/optimize-images.mjs\`.

## Summary

| Metric | Value |
|---|---|
| Photographs processed | ${images.length} |
| Responsive variants generated | ${variantCount} |
| Total original (master) size | **${bytes(totalOriginal)}** |
| Total optimized size, every variant and format | **${bytes(totalOptimized)}** |
| Largest-variant AVIF payload, one per photograph | **${bytes(totalDelivered)}** |
| Reduction, master to largest AVIF | **${((1 - totalDelivered / totalOriginal) * 100).toFixed(1)}%** |
| Reduction, master to all generated variants | **${((1 - totalOptimized / totalOriginal) * 100).toFixed(1)}%** |

A browser never downloads every variant: \`srcset\` and \`sizes\` select exactly one
file per photograph per viewport, so the realistic page payload is far below the
"every variant" figure above.

Master photographs remain untouched in \`assets-source/originals/\` and are excluded
from the production build.

## Per-photograph results

| Original | Original dimensions | Original size | Orientation | Formats | Largest optimized | Largest AVIF size | Compression | Variants | Quality notes |
|---|---|---|---|---|---|---|---|---|---|
${rows}

## Variant detail

${perImageDetail}
## Quality verification

Encoder settings — AVIF q58 4:4:4, WebP q80, JPEG q84 mozjpeg 4:4:4, Lanczos3
resampling — were chosen by comparing optimized output against the masters at
100% zoom, checking skin tones, fabric texture, hair detail and shadow gradation.
Chroma subsampling is disabled (4:4:4) because fashion photography carries
saturated fabric colour that 4:2:0 visibly degrades.

All public variants are stripped of EXIF and GPS metadata and delivered as sRGB.
`;

  await mkdir(path.dirname(REPORT_FILE), { recursive: true });
  await writeFile(REPORT_FILE, content, 'utf8');
}

async function main() {
  if (!existsSync(SOURCE_DIR)) {
    console.error(`Source directory not found: ${SOURCE_DIR}`);
    process.exit(1);
  }

  const files = (await readdir(SOURCE_DIR)).filter((f) => SUPPORTED_INPUT.test(f)).sort();

  if (files.length === 0) {
    console.error(`No supported photographs found in ${SOURCE_DIR}`);
    process.exit(1);
  }

  log(`Optimizing ${files.length} photographs${FORCE ? ' (forced rebuild)' : ''}...\n`);

  const seen = new Map();
  const images = [];

  for (const file of files) {
    const slug = slugify(file);
    if (seen.has(slug)) {
      console.warn(`  ! duplicate slug "${slug}" from ${file} and ${seen.get(slug)} — skipping`);
      continue;
    }
    seen.set(slug, file);

    try {
      const image = await processImage(file);
      images.push(image);
      log(
        `  ${image.id.padEnd(20)} ${String(image.originalWidth).padStart(5)}x${String(image.originalHeight).padEnd(6)} ${bytes(image.originalBytes).padStart(9)} -> ${bytes(image.stats.largestAvif).padStart(9)} AVIF  (${(image.stats.compression * 100).toFixed(1)}% smaller, ${image.variants.length} variants, ${image.stats.generated} new / ${image.stats.skipped} cached)`,
      );
    } catch (error) {
      console.error(`  ! failed to process ${file}: ${error.message}`);
    }
  }

  if (images.length === 0) {
    console.error('No photographs were processed successfully.');
    process.exit(1);
  }

  await writeManifest(images);
  await writeReport(images);

  const totalOriginal = images.reduce((s, i) => s + i.originalBytes, 0);
  const totalDelivered = images.reduce((s, i) => s + i.stats.largestAvif, 0);

  log(`\nManifest -> ${path.relative(process.cwd(), MANIFEST_FILE)}`);
  log(`Report   -> ${path.relative(process.cwd(), REPORT_FILE)}`);
  log(
    `\nMasters ${bytes(totalOriginal)} -> largest AVIF per photograph ${bytes(totalDelivered)} (${((1 - totalDelivered / totalOriginal) * 100).toFixed(1)}% reduction).`,
  );
}

await main();
