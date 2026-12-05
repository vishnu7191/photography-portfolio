import { expect, test } from '@playwright/test';
import { settlePage, watchForErrors } from './helpers';

test.describe('portfolio gallery', () => {
  test('all work is shown by default', async ({ page }) => {
    await page.goto('/work');
    await settlePage(page);

    const allButton = page.getByRole('button', { name: 'All Work', exact: true });
    await expect(allButton).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('main button[aria-label^="Open photograph"]')).toHaveCount(16);
  });

  test('category filtering narrows the set and is announced', async ({ page }) => {
    await page.goto('/work');
    await settlePage(page);

    const total = await page.locator('main button[aria-label^="Open photograph"]').count();

    await page.getByRole('button', { name: 'Portrait', exact: true }).click();
    await page.waitForTimeout(600);

    const filtered = await page.locator('main button[aria-label^="Open photograph"]').count();
    expect(filtered).toBeGreaterThan(0);
    expect(filtered).toBeLessThan(total);

    await expect(page.getByRole('button', { name: 'Portrait', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await page.getByRole('button', { name: 'All Work', exact: true }).click();
    await page.waitForTimeout(600);
    expect(await page.locator('main button[aria-label^="Open photograph"]').count()).toBe(total);
  });

  test('only categories that contain photographs are offered', async ({ page }) => {
    await page.goto('/work');
    const filters = page.getByRole('navigation', { name: /Filter photography/i });

    // Conceptual has no photographs in the library, so it must not appear.
    await expect(filters.getByRole('button', { name: 'Conceptual', exact: true })).toHaveCount(0);
    await expect(filters.getByRole('button', { name: 'Fashion', exact: true })).toBeVisible();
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

  test('a mixed-orientation collection lays out without gaps or distortion', async ({ page }) => {
    // Leather Goods mixes portrait, landscape and macro detail work.
    await page.goto('/work/leather-goods');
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

  test('a portrait-only collection lays out correctly', async ({ page }) => {
    await page.goto('/work/editorial-portraits');
    await settlePage(page);
    await expect(page.locator('.kc-tile-frame').first()).toBeVisible();
  });

  test('collection counts match the photographs shown', async ({ page }) => {
    await page.goto('/work/editorial-portraits');
    await settlePage(page);

    const stated = await page
      .getByText(/photographs$/)
      .first()
      .textContent();
    const count = Number((stated ?? '').match(/\d+/)?.[0]);

    // One photograph leads the page as the cover; the rest form the gallery.
    const inGallery = await page.locator('main button[aria-label^="Open photograph"]').count();
    expect(inGallery).toBe(count);
  });

  test('the gallery produces no console errors while browsing', async ({ page }) => {
    const { errors } = watchForErrors(page);

    await page.goto('/work');
    await settlePage(page);
    await page.getByRole('button', { name: 'Commercial', exact: true }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Fashion', exact: true }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'All Work', exact: true }).click();
    await page.waitForTimeout(500);

    expect(errors).toEqual([]);
  });
});
