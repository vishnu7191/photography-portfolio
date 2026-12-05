#!/usr/bin/env node
/**
 * Ad-hoc visual check helper.
 *
 *   node scripts/shot.mjs <path> <width> <height> <outfile> [--full] [--wait=ms] [--measure]
 *
 * Captures a screenshot against the running preview server and reports console
 * errors, failed requests and horizontal overflow. `--full` scrolls the whole
 * page first so scroll-triggered reveals have actually fired before capture.
 * Used during development; the committed suite lives in tests/e2e.
 */

import { chromium } from '@playwright/test';

const [, , routePath = '/', w = '1440', h = '900', out = 'shot.png', ...rest] = process.argv;
const full = rest.includes('--full');
const measure = rest.includes('--measure');
const waitArg = rest.find((a) => a.startsWith('--wait='));
const wait = waitArg ? Number(waitArg.split('=')[1]) : 1400;

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: Number(w), height: Number(h) },
  deviceScaleFactor: 1,
});
const page = await context.newPage();

const errors = [];
const failures = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => failures.push(`${r.url()} — ${r.failure()?.errorText}`));
page.on('response', (r) => {
  if (r.status() >= 400) failures.push(`${r.status()} ${r.url()}`);
});

await page.goto(`http://localhost:4173${routePath}`, { waitUntil: 'networkidle' });
await page.waitForTimeout(wait);

if (full) {
  // Walk the page so IntersectionObserver reveals fire and lazy images load.
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.75;
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 180));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 400));
  });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(700);
}

const report = await page.evaluate(() => {
  const doc = document.documentElement;
  const sections = [...document.querySelectorAll('main > div > section, main section')].map(
    (el) => {
      const r = el.getBoundingClientRect();
      return {
        label: el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || '(section)',
        top: Math.round(r.top + window.scrollY),
        height: Math.round(r.height),
        bg: getComputedStyle(el).backgroundColor,
      };
    },
  );
  const hidden = [...document.querySelectorAll('img')].filter(
    (img) => Number(getComputedStyle(img).opacity) < 0.95,
  ).length;
  return {
    overflow: doc.scrollWidth - doc.clientWidth,
    pageHeight: doc.scrollHeight,
    images: document.querySelectorAll('img').length,
    hiddenImages: hidden,
    sections,
  };
});

await page.screenshot({ path: out, fullPage: full });

console.log(`shot: ${out}  ${w}x${h}  route=${routePath}`);
console.log(`page height: ${report.pageHeight}px   horizontal overflow: ${report.overflow}px`);
console.log(`images: ${report.images} (${report.hiddenImages} still faded in)`);
if (measure) {
  for (const s of report.sections) {
    console.log(
      `  ${String(s.top).padStart(6)}  h=${String(s.height).padStart(5)}  ${s.bg}  ${s.label}`,
    );
  }
}
console.log(errors.length ? 'console errors:\n  ' + errors.join('\n  ') : 'console errors: none');
console.log(
  failures.length ? 'failed requests:\n  ' + failures.join('\n  ') : 'failed requests: none',
);

await browser.close();
