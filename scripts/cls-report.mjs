#!/usr/bin/env node
/**
 * Layout-shift diagnostic.
 *
 *   node scripts/cls-report.mjs [route] [width] [height]
 *
 * Reports every layout shift the page records, naming the element that moved,
 * so a CLS regression can be traced to its cause rather than guessed at.
 */

import { chromium } from '@playwright/test';

const [, , route = '/work', width = '1440', height = '900'] = process.argv;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(width), height: Number(height) } });

await page.addInitScript(() => {
  window.__shifts = [];
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.hadRecentInput) continue;
      window.__shifts.push({
        value: Number(entry.value.toFixed(4)),
        t: Math.round(entry.startTime),
        sources: (entry.sources ?? []).map((s) => ({
          node: s.node
            ? `${s.node.tagName}.${String(s.node.className || '').slice(0, 44)}`
            : '(unknown)',
          from: `y=${Math.round(s.previousRect.y)} h=${Math.round(s.previousRect.height)}`,
          to: `y=${Math.round(s.currentRect.y)} h=${Math.round(s.currentRect.height)}`,
        })),
      });
    }
  }).observe({ type: 'layout-shift', buffered: true });
});

await page.goto(`http://localhost:4173${route}`, { waitUntil: 'networkidle' });

await page.evaluate(async () => {
  const step = window.innerHeight * 0.7;
  for (let y = 0; y <= document.body.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 120));
  }
  window.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 300));
});
await page.waitForTimeout(1500);

const shifts = await page.evaluate(() => window.__shifts);
const total = shifts.reduce((sum, s) => sum + s.value, 0);

console.log(`route=${route}  ${width}x${height}`);
console.log(`total CLS ${total.toFixed(4)} across ${shifts.length} shifts\n`);
for (const shift of shifts.slice(0, 15)) console.log(JSON.stringify(shift));

await browser.close();
