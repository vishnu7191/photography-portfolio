#!/usr/bin/env node
/**
 * Generates the derived branding assets from the interlocking KC mark:
 *
 *   public/favicon.svg          scalable, on deep black
 *   public/apple-touch-icon.png 180x180 raster fallback
 *   public/og-image.jpg         1200x630 social sharing card
 *
 *   node scripts/image-optimization/generate-branding.mjs      (npm run branding)
 *
 * ---------------------------------------------------------------------------
 * Two geometries, and why
 * ---------------------------------------------------------------------------
 *
 * The mark on screen (src/assets/branding/KCLogo.tsx) is a high-contrast serif:
 * a 7-unit stem, a 3-unit hairline serif, a C that thins to 3 units at the top
 * and bottom. At 48px that contrast is the whole character of the thing.
 *
 * At 16px — a browser tab — a 3-unit serif on a 108-unit grid is 0.44 of a
 * pixel. It does not render; it dissolves into grey fringing, and the mark
 * reads as a smudge. This is the reason the old flat monogram was kept for the
 * favicon in the first place.
 *
 * So the icon gets its own cut of the same letterforms, with the hairlines
 * thickened until they survive: stem 7 -> 9, serifs 3 -> 4.5, the C's thin
 * sections 3 -> 5. Same construction, same proportions, same interlock —
 * drawn for the size it will actually be seen at, which is what a type foundry
 * would call an optical size and not a different logo.
 *
 * DISPLAY_* is the exact on-screen geometry and is used where there is room
 * for it: the 1200x630 social card.
 *
 * Change KCLogo.tsx and both sets below have to change with it.
 */

import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from './config.mjs';

const PUBLIC_DIR = path.join(ROOT, 'public');
const HERO_SOURCE = path.join(ROOT, 'assets-source', 'originals', 'Main landing image.jpg');

const INK = '#111111';
const IVORY = '#F8F6F1';
const GOLD = '#B69B78';
const DEEP_BLACK = '#0C0C0C';

/** The on-screen mark, exactly as KCLogo.tsx draws it. 108x108 grid. */
const DISPLAY = {
  c: 'M90.5 38.4A35 36 0 1 0 90.5 93.6L88.5 91.3A28 33 0 1 1 88.5 40.7Z',
  k: [
    'M10 6h7v72h-7z',
    'M4 6h19v3H4zM4 75h19v3H4z',
    'M17 44 49.5 6h4L17 49z',
    'M17 36 57.5 78h-11.5L17 47.5z',
    'M45 6h12v3H45zM44 75h15v3H44z',
  ],
  bounds: { x: 4, y: 6, width: 99, height: 96 },
};

/** The same mark cut for small sizes. See the note at the top of this file. */
const ICON = {
  c: 'M90.5 38.4A35 36 0 1 0 90.5 93.6L87.2 89.7A26 31 0 1 1 87.2 42.3Z',
  k: [
    'M10 6h9v72h-9z',
    'M3.5 6h21v4.5H3.5zM3.5 73.5h21v4.5H3.5z',
    'M19 42 49 6h5L19 49z',
    'M19 35 58.5 78h-12L19 47.5z',
    'M44.5 6h13.5v4.5H44.5zM43.5 73.5h16.5v4.5H43.5z',
  ],
  bounds: { x: 3.5, y: 6, width: 99.5, height: 96 },
};

/**
 * Lays a mark out on a square canvas, optically centred.
 *
 * The C is always gold and the K always takes the surface's ink, which is the
 * one rule the brand mark has. `inset` is the share of the canvas left as
 * breathing room around it.
 */
function markOn(canvas, { geometry, ink, background, inset = 0.2 }) {
  const { bounds } = geometry;
  const available = canvas * (1 - inset);
  const scale = Math.min(available / bounds.width, available / bounds.height);
  const tx = (canvas - bounds.width * scale) / 2 - bounds.x * scale;
  const ty = (canvas - bounds.height * scale) / 2 - bounds.y * scale;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${canvas} ${canvas}" width="${canvas}" height="${canvas}" role="img" aria-label="KC — Kalyan Chakaravarthi">
  <title>KC</title>
  ${background ? `<rect width="${canvas}" height="${canvas}" fill="${background}"/>` : ''}
  <g transform="translate(${tx.toFixed(3)} ${ty.toFixed(3)}) scale(${scale.toFixed(5)})">
    <path d="${geometry.c}" fill="${GOLD}"/>
    <g fill="${ink}">
${geometry.k.map((d) => `      <path d="${d}"/>`).join('\n')}
    </g>
  </g>
</svg>
`;
}

async function buildOgImage() {
  const width = 1200;
  const height = 630;

  // Photograph on the right third, cinematic black field carrying the mark.
  const photoWidth = 460;
  const photo = await sharp(HERO_SOURCE)
    .rotate()
    .toColourspace('srgb')
    .resize({ width: photoWidth, height, fit: 'cover', position: 'top', kernel: 'lanczos3' })
    .toBuffer();

  const markScale = 1.45;
  const { bounds } = DISPLAY;
  const markHeight = bounds.height * markScale;
  const markX = 92 - bounds.x * markScale;
  const markY = 210 - bounds.y * markScale;

  const overlay = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <g transform="translate(${markX.toFixed(2)} ${markY.toFixed(2)}) scale(${markScale})">
        <path d="${DISPLAY.c}" fill="${GOLD}"/>
        <g fill="${IVORY}">${DISPLAY.k.map((d) => `<path d="${d}"/>`).join('')}</g>
      </g>
      <text x="92" y="${(210 + markHeight + 58).toFixed(0)}" fill="${IVORY}" font-family="Manrope, Helvetica, Arial, sans-serif" font-size="27" font-weight="500" letter-spacing="8.5">KALYAN CHAKARAVARTHI</text>
      <text x="94" y="${(210 + markHeight + 102).toFixed(0)}" fill="${GOLD}" font-family="Manrope, Helvetica, Arial, sans-serif" font-size="16" font-weight="500" letter-spacing="4.2">FASHION · EDITORIAL · PORTRAIT</text>
      <rect x="${width - photoWidth - 1}" y="0" width="1" height="${height}" fill="rgba(248,246,241,0.18)"/>
    </svg>`,
  );

  await sharp({
    create: { width, height, channels: 3, background: DEEP_BLACK },
  })
    .composite([
      { input: photo, left: width - photoWidth, top: 0 },
      { input: overlay, left: 0, top: 0 },
    ])
    .jpeg({ quality: 86, mozjpeg: true, progressive: true })
    .toFile(path.join(PUBLIC_DIR, 'og-image.jpg'));
}

async function main() {
  await mkdir(PUBLIC_DIR, { recursive: true });

  const favicon = markOn(128, {
    geometry: ICON,
    ink: IVORY,
    background: INK,
    inset: 0.2,
  });
  await writeFile(path.join(PUBLIC_DIR, 'favicon.svg'), favicon, 'utf8');

  // Rasterised from a large canvas and scaled down, so the hairlines get
  // antialiased rather than dropped.
  await sharp(Buffer.from(markOn(512, { geometry: ICON, ink: IVORY, background: INK, inset: 0.2 })))
    .resize(180, 180, { kernel: 'lanczos3' })
    .png()
    .toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));

  await buildOgImage();

  console.log('Branding assets written:');
  console.log('  public/favicon.svg          (interlocking KC, icon cut)');
  console.log('  public/apple-touch-icon.png (180x180)');
  console.log('  public/og-image.jpg         (1200x630, display cut)');
}

await main();
