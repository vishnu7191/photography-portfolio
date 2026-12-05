#!/usr/bin/env node
/**
 * Generates the derived branding assets from the single KC monogram geometry:
 *
 *   public/favicon.svg          scalable, ivory mark on deep black
 *   public/apple-touch-icon.png 180x180 raster fallback
 *   public/og-image.jpg         1200x630 social sharing card
 *
 * Run after changing the monogram paths in src/assets/branding/KCMonogram.tsx
 * (the geometry below is the same set of paths).
 *
 *   node scripts/image-optimization/generate-branding.mjs
 */

import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from './config.mjs';

const PUBLIC_DIR = path.join(ROOT, 'public');
const HERO_SOURCE = path.join(ROOT, 'assets-source', 'originals', 'Main landing image.jpg');

const INK = '#111111';
const IVORY = '#F8F6F1';
const DEEP_BLACK = '#0C0C0C';

/** Monogram paths, in a 104x72 viewBox. Mirrors KCMonogram.tsx. */
const MONOGRAM_PATHS = `
  <path d="M9.6 8.5h6.6v55H9.6z"/>
  <path d="M4 8.5h17.8v2H4zM4 61.5h17.8v2H4z"/>
  <path d="M10.79 40.95 38.89 8.5h4.21L13.21 43.05z"/>
  <path d="M13.996 33.895 45.2 63.5h-8.4L10.004 38.105z"/>
  <path d="M34.6 8.5H46v2H34.6zM36 61.5h12.2v2H36z"/>
  <g transform="translate(0.2 3.12) scale(0.912)"><path d="M89.6 5.9c7.9 0 14.5 2.3 19.1 6.1l-2.5 10.9h-1.7c-1.2-8.6-6.9-14.3-15.2-14.3-10.9 0-18.4 9.9-18.4 27.4s7.5 27.4 18.4 27.4c8.6 0 14.4-5.9 15.6-15.1h1.7l2.3 11.5c-4.7 4-11.4 6.3-19.6 6.3-16.4 0-27.6-11.3-27.6-30.1S73 5.9 89.6 5.9z"/></g>`;

/** Inked bounds of the paths above (not the full viewBox). */
const GLYPH = { x: 4, y: 8.5, width: 95.3, height: 55 };

/**
 * Centres the monogram optically inside a square (or any) canvas.
 * `inset` is the fraction of the canvas left as breathing room.
 */
function monogramOn(canvas, { fill, background, inset = 0.22 }) {
  const available = canvas * (1 - inset);
  const scale = Math.min(available / GLYPH.width, available / GLYPH.height);
  const tx = (canvas - GLYPH.width * scale) / 2 - GLYPH.x * scale;
  const ty = (canvas - GLYPH.height * scale) / 2 - GLYPH.y * scale;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${canvas} ${canvas}" width="${canvas}" height="${canvas}" role="img" aria-label="KC — Kalyan Chakaravarthi">
  <title>KC</title>
  ${background ? `<rect width="${canvas}" height="${canvas}" fill="${background}"/>` : ''}
  <g transform="translate(${tx.toFixed(3)} ${ty.toFixed(3)}) scale(${scale.toFixed(5)})" fill="${fill}">${MONOGRAM_PATHS}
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

  const markScale = 1.55;
  const markWidth = GLYPH.width * markScale;
  const markHeight = GLYPH.height * markScale;
  const markX = 92 - GLYPH.x * markScale;
  const markY = 232 - GLYPH.y * markScale;

  const overlay = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <g transform="translate(${markX.toFixed(2)} ${markY.toFixed(2)}) scale(${markScale})" fill="${IVORY}">${MONOGRAM_PATHS}</g>
      <text x="92" y="${(232 + markHeight + 56).toFixed(0)}" fill="${IVORY}" font-family="Manrope, Helvetica, Arial, sans-serif" font-size="27" font-weight="500" letter-spacing="8.5">KALYAN CHAKARAVARTHI</text>
      <text x="94" y="${(232 + markHeight + 100).toFixed(0)}" fill="#B69B78" font-family="Manrope, Helvetica, Arial, sans-serif" font-size="16" font-weight="500" letter-spacing="4.2">FASHION · EDITORIAL · PORTRAIT</text>
      <rect x="${width - photoWidth - 1}" y="0" width="1" height="${height}" fill="rgba(248,246,241,0.18)"/>
    </svg>`,
  );
  void markWidth;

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

  const favicon = monogramOn(128, { fill: IVORY, background: INK, inset: 0.26 });
  await writeFile(path.join(PUBLIC_DIR, 'favicon.svg'), favicon, 'utf8');

  await sharp(Buffer.from(monogramOn(512, { fill: IVORY, background: INK, inset: 0.26 })))
    .resize(180, 180)
    .png()
    .toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));

  await buildOgImage();

  console.log('Branding assets written:');
  console.log('  public/favicon.svg');
  console.log('  public/apple-touch-icon.png');
  console.log('  public/og-image.jpg');
}

await main();
