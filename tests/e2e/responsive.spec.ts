import { expect, test } from '@playwright/test';
import {
  ROUTES,
  VIEWPORTS,
  brokenImages,
  distortedImages,
  horizontalOverflow,
  settlePage,
} from './helpers';

/**
 * Responsive verification.
 *
 * Runs on Chromium only: these assertions are about layout maths, which is
 * viewport-driven rather than engine-driven, and repeating 16 widths across
 * five browser projects would add many minutes for no additional signal.
 * Cross-browser behaviour is covered by navigation.spec.ts and lightbox.spec.ts,
 * which run on every project.
 */
test.describe('responsive layout', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'layout maths is engine-independent');

  for (const viewport of VIEWPORTS) {
    test(`${viewport.width}px (${viewport.label}) has no horizontal overflow`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      for (const route of ROUTES) {
        await page.goto(route, { waitUntil: 'networkidle' });
        await settlePage(page);

        const overflow = await horizontalOverflow(page);
        expect(
          overflow,
          `${route} at ${viewport.width}px overflows by ${overflow}px`,
        ).toBeLessThanOrEqual(1);
      }
    });
  }

  test('photographs are never stretched or distorted', async ({ page }) => {
    for (const viewport of [VIEWPORTS[0], VIEWPORTS[8], VIEWPORTS[12], VIEWPORTS[15]]) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      for (const route of ['/', '/work', '/work/leather-goods', '/about']) {
        await page.goto(route, { waitUntil: 'networkidle' });
        await settlePage(page);
        expect(
          await distortedImages(page),
          `distorted photographs on ${route} at ${viewport.width}px`,
        ).toEqual([]);
        expect(await brokenImages(page), `broken images on ${route}`).toEqual([]);
      }
    }
  });

  test('the gallery column count follows the breakpoint table', async ({ page }) => {
    const expectations: Array<{ width: number; columns: number }> = [
      { width: 360, columns: 1 },
      { width: 480, columns: 2 },
      { width: 768, columns: 2 },
      { width: 1024, columns: 3 },
      { width: 1440, columns: 3 },
      { width: 1920, columns: 4 },
    ];

    for (const { width, columns } of expectations) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/work', { waitUntil: 'networkidle' });
      await settlePage(page);

      // The first row contains only portrait photographs, so its item count is
      // the column count.
      const firstRowItems = await page
        .getByTestId('gallery-row')
        .first()
        .locator('ul > li')
        .count();

      expect(firstRowItems, `columns at ${width}px`).toBe(columns);
    }
  });

  test('photographs in a justified row share one height', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/work', { waitUntil: 'networkidle' });
    await settlePage(page);

    const rows = page.getByTestId('gallery-row');
    const rowCount = await rows.count();
    expect(rowCount).toBeGreaterThan(1);

    for (let i = 0; i < rowCount; i += 1) {
      const heights = await rows
        .nth(i)
        .locator('.kc-tile-frame')
        .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));

      if (heights.length < 2) continue;
      const spread = Math.max(...heights) - Math.min(...heights);
      expect(spread, `row ${i} heights ${heights.join(', ')}`).toBeLessThanOrEqual(2);
    }
  });

  test('desktop navigation becomes a hamburger on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(page.getByRole('button', { name: /open navigation menu/i })).toBeHidden();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('button', { name: /open navigation menu/i })).toBeVisible();
  });

  test('mobile landscape orientation still fits', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });

    for (const route of ['/', '/work', '/about', '/contact']) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await settlePage(page);
      expect(await horizontalOverflow(page), `${route} in landscape`).toBeLessThanOrEqual(1);
    }
  });

  test('the layout survives a 200% browser zoom', async ({ page }) => {
    // Zooming is equivalent to halving the CSS viewport at the same device size.
    await page.setViewportSize({ width: 640, height: 450 });
    for (const route of ['/', '/work', '/contact']) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await settlePage(page);
      expect(await horizontalOverflow(page), `${route} at 200% zoom`).toBeLessThanOrEqual(1);
    }
  });

  test('interactive controls meet the minimum touch target size', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/contact');

    // WCAG 2.2 AA (2.5.8) exempts links inline in a block of text; these are the
    // page's standalone controls, which must all clear the minimum.
    const targets = page.locator('main a[href^="mailto:"], main a[href^="tel:"], main button');
    const count = await targets.count();

    for (let i = 0; i < count; i += 1) {
      const box = await targets.nth(i).boundingBox();
      if (!box || box.width === 0) continue;
      // 24px is the WCAG 2.2 AA minimum; text links are exempt but ours clear it.
      expect(Math.min(box.width, box.height), `target ${i}`).toBeGreaterThanOrEqual(24);
    }
  });
});
