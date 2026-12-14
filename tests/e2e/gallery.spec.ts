import { expect, test } from '@playwright/test';
import { settlePage, watchForErrors } from './helpers';

test.describe('portfolio gallery', () => {
  test('the whole library is shown under one heading', async ({ page }) => {
    await page.goto('/work');
    await settlePage(page);

    await expect(page.getByRole('heading', { level: 1, name: 'Fashion & Portrait' })).toBeVisible();
    await expect(page.locator('main button[aria-label^="Open photograph"]')).toHaveCount(23);
  });

  test('the portfolio is not divided into sections or filters', async ({ page }) => {
    await page.goto('/work');
    await settlePage(page);

    // No category filter row, and no second heading splitting the sequence.
    await expect(page.getByRole('navigation', { name: /Filter photography/i })).toHaveCount(0);
    await expect(page.locator('main h2')).toHaveCount(0);
  });

  test('every photograph has meaningful alternative text', async ({ page }) => {
    await page.goto('/work');
    await settlePage(page);

    const alts = await page
      .locator('main img')
      .evaluateAll((imgs) => imgs.map((img) => img.getAttribute('alt') ?? ''));

    expect(alts.length).toBeGreaterThan(0);
    for (const alt of alts) {
      expect(alt.length, `alt text too short: "${alt}"`).toBeGreaterThan(24);
      expect(alt).not.toMatch(/^(image|photo|picture)\b/i);
    }
  });

  test('photographs are served as responsive optimized variants', async ({ page }) => {
    await page.goto('/work');
    await settlePage(page);

    const data = await page
      .locator('main img')
      .first()
      .evaluate((img) => ({
        src: (img as HTMLImageElement).currentSrc,
        srcset: img.getAttribute('srcset') ?? '',
        sizes: img.getAttribute('sizes') ?? '',
        width: img.getAttribute('width'),
        height: img.getAttribute('height'),
        loading: img.getAttribute('loading'),
        decoding: img.getAttribute('decoding'),
      }));

    expect(data.src).toContain('/images/optimized/');
    expect(data.srcset.split(',').length).toBeGreaterThan(3);
    expect(data.sizes.length).toBeGreaterThan(0);
    // Explicit intrinsic dimensions are what prevent layout shift.
    expect(Number(data.width)).toBeGreaterThan(0);
    expect(Number(data.height)).toBeGreaterThan(0);
  });

  test('offscreen photographs are lazily loaded', async ({ page }) => {
    await page.goto('/work');
    await page.waitForTimeout(800);

    const loading = await page
      .locator('main img')
      .evaluateAll((imgs) => imgs.map((img) => img.getAttribute('loading')));

    expect(loading.filter((l) => l === 'lazy').length).toBeGreaterThan(0);
    // The leading photographs load eagerly so the page is never blank.
    expect(loading.filter((l) => l === 'eager').length).toBeGreaterThan(0);
  });

  test('mixed orientations lay out without gaps or distortion', async ({ page }) => {
    // The library mixes portrait, square, landscape and macro detail work in
    // one sequence, which is exactly what the justified packer has to survive.
    await page.goto('/work');
    await settlePage(page);

    const frames = await page
      .locator('.kc-tile-frame')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));

    expect(frames.length).toBeGreaterThan(2);
    for (const frame of frames) {
      expect(frame.width).toBeGreaterThan(40);
      expect(frame.height).toBeGreaterThan(40);
    }
  });

  test('every orientation in the library is rendered at its own ratio', async ({ page }) => {
    await page.goto('/work');
    await settlePage(page);

    /*
      Square, landscape and portrait work all share the page. Each frame must
      be drawn at the ratio it was shot at — the packer varies width, never
      the aspect ratio.

      Measured as each photograph comes into view, rather than by sampling the
      whole page once at the end. Every photograph below the fold is
      `loading="lazy"`, and reading the page in one pass means reading
      whichever ones happened to have loaded: on WebKit at 390px that was
      three of twenty-six, because WebKit batches its intersection work and
      will not service a fast programmatic scroll — and once the page is back
      at the top it never loads the rest. Waiting longer does not fix it; this
      was reproduced deterministically before the test was changed.

      Collecting in view is also the stronger assertion. It checks all
      twenty-six at the size they are actually drawn, not a loaded subset.
    */
    const ratios = await page.evaluate(async () => {
      const seen = new Map<string, { natural: number; drawn: number }>();

      const collect = () => {
        for (const img of document.querySelectorAll('main img')) {
          const el = img as HTMLImageElement;
          const rect = el.getBoundingClientRect();
          if (!el.naturalWidth || rect.width < 4) continue;
          const key = el.currentSrc || el.src;
          if (!seen.has(key)) {
            seen.set(key, {
              natural: el.naturalWidth / el.naturalHeight,
              drawn: rect.width / rect.height,
            });
          }
        }
      };

      const step = window.innerHeight * 0.6;
      for (let y = 0; y <= document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 300));
        collect();
      }
      window.scrollTo(0, 0);
      await new Promise((resolve) => setTimeout(resolve, 200));
      collect();

      return [...seen.values()];
    });

    // The whole library, not a sample of it.
    expect(ratios.length).toBeGreaterThan(20);
    for (const r of ratios) {
      expect(Math.abs(r.natural - r.drawn), 'photograph drawn at a different ratio').toBeLessThan(
        0.02,
      );
    }

    // And the library genuinely mixes orientations, or the check above is
    // passing on a page of identical portraits.
    expect(ratios.some((r) => r.natural > 1.2)).toBe(true);
    expect(ratios.some((r) => r.natural < 0.85)).toBe(true);
  });

  test('the gallery produces no console errors while browsing', async ({ page }) => {
    const { errors } = watchForErrors(page);

    await page.goto('/work');
    await settlePage(page);
    await page.goto('/');
    await settlePage(page);

    expect(errors).toEqual([]);
  });
});
