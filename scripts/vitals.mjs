#!/usr/bin/env node
/**
 * Core Web Vitals against the production build.
 *
 *   node scripts/vitals.mjs [route...]
 *
 * Reports LCP, CLS and total transfer per route. Measured in a cold context
 * with the cache disabled, which is the worst realistic case for a visitor.
 */
import { chromium } from '@playwright/test';

const routes = process.argv.slice(2);
const targets = routes.length
  ? routes
  : ['/', '/work', '/work/leather-goods', '/about', '/contact'];

const browser = await chromium.launch();
const rows = [];

for (const route of targets) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  let bytes = 0;
  page.on('response', async (response) => {
    try {
      bytes += (await response.body()).length;
    } catch {
      /* body unavailable */
    }
  });

  await page.addInitScript(() => {
    window.__lcp = 0;
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__lcp = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

  await page.goto(`http://localhost:4173${route}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const { lcp, cls } = await page.evaluate(() => ({ lcp: window.__lcp, cls: window.__cls }));
  rows.push({
    route,
    lcp: Math.round(lcp),
    cls: Number(cls.toFixed(4)),
    kb: Math.round(bytes / 1024),
  });

  await context.close();
}

console.log('route                     LCP      CLS     transfer');
for (const r of rows) {
  console.log(
    `${r.route.padEnd(24)} ${String(r.lcp + 'ms').padStart(7)} ${String(r.cls).padStart(8)} ${String(r.kb + ' KB').padStart(10)}`,
  );
}

await browser.close();
