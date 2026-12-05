import { expect, test, type Page } from '@playwright/test';
import { settlePage } from './helpers';

/**
 * `locator.click()` scrolls its target into view first, which would move the
 * page before the viewer opens and make scroll-restoration assertions
 * meaningless. These helpers click a point that is already on screen instead.
 */
async function clickVisibleTile(page: Page): Promise<boolean> {
  const point = await page.evaluate(() => {
    for (const tile of document.querySelectorAll('main button[aria-label^="Open photograph"]')) {
      const rect = tile.getBoundingClientRect();
      const centreY = rect.top + rect.height / 2;
      // Clear of the floating header, which sits over the gallery.
      if (centreY > 160 && centreY < window.innerHeight - 70) {
        return { x: Math.round(rect.left + rect.width / 2), y: Math.round(centreY) };
      }
    }
    return null;
  });

  if (!point) return false;
  await page.mouse.click(point.x, point.y);
  return true;
}

async function openViewer(page: Page) {
  await page.locator('main button[aria-label^="Open photograph"]').first().click();
  await page.waitForSelector('.pswp--open', { timeout: 10_000 });
  await page.waitForFunction(
    () => {
      // Skip the inline placeholder PhotoSwipe paints first.
      const img = document.querySelector('.pswp__img:not(.pswp__img--placeholder)');
      return Boolean(img && (img.getAttribute('src') ?? '').startsWith('/images/'));
    },
    null,
    { timeout: 10_000 },
  );
}

test.describe('full-screen photography viewer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/work');
    await settlePage(page);
  });

  test('opens on a deep black field with the whole photograph visible', async ({ page }) => {
    await openViewer(page);

    await expect(page.locator('.pswp--open')).toBeVisible();
    await expect(page.locator('.pswp__bg')).toHaveCSS('background-color', 'rgb(12, 12, 12)');

    // The image must fit inside the viewport: nothing cropped out of frame.
    const fits = await page
      .locator('.pswp__img:not(.pswp__img--placeholder)')
      .first()
      .evaluate((img) => {
        const rect = img.getBoundingClientRect();
        return rect.width <= window.innerWidth + 1 && rect.height <= window.innerHeight + 1;
      });
    expect(fits).toBe(true);
  });

  test('shows a counter and advances with the arrow keys', async ({ page }) => {
    await openViewer(page);

    const counter = page.locator('.pswp__counter');
    await expect(counter).toBeVisible();
    const first = await counter.textContent();

    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(600);
    const second = await counter.textContent();
    expect(second).not.toBe(first);

    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(600);
    expect(await counter.textContent()).toBe(first);
  });

  test('has accessible zoom and close controls', async ({ page }) => {
    await openViewer(page);

    for (const name of [/zoom photograph/i, /close photograph viewer/i]) {
      await expect(page.getByRole('button', { name })).toBeVisible();
    }
  });

  test('offers previous and next arrows where a pointer is available', async ({
    page,
    isMobile,
  }) => {
    // On touch devices PhotoSwipe deliberately hides the arrows: swiping is
    // the navigation, and arrows would sit under the reader's thumb.
    test.skip(Boolean(isMobile), 'arrows are hidden on touch; swipe is covered separately');

    await openViewer(page);
    for (const name of [/previous photograph/i, /next photograph/i]) {
      await expect(page.getByRole('button', { name })).toBeVisible();
    }
  });

  test('closes with Escape and with the close button', async ({ page }) => {
    await openViewer(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('.pswp--open')).toHaveCount(0);

    await openViewer(page);
    await page.getByRole('button', { name: /close photograph viewer/i }).click();
    await expect(page.locator('.pswp--open')).toHaveCount(0);
  });

  test('returns focus to the photograph that opened it', async ({ page }) => {
    await openViewer(page);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(700);

    const label = await page.evaluate(
      () => document.activeElement?.getAttribute('aria-label') ?? '',
    );
    expect(label).toMatch(/^Open photograph/);
  });

  test('restores the gallery scroll position', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, 1200));
    await page.waitForTimeout(700);
    const before = await page.evaluate(() => window.scrollY);

    const clicked = await clickVisibleTile(page);
    test.skip(!clicked, 'no photograph fully on screen at this viewport');

    await page.waitForSelector('.pswp--open');
    await page.waitForTimeout(600);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);

    const after = await page.evaluate(() => window.scrollY);
    expect(Math.abs(after - before)).toBeLessThan(40);
  });

  test('serves an optimized variant and never a master photograph', async ({ page }) => {
    await openViewer(page);

    const slide = page.locator('.pswp__img:not(.pswp__img--placeholder)').first();
    const src = await slide.getAttribute('src');
    expect(src).toContain('/images/optimized/');
    expect(src).not.toContain('assets-source');
    expect(src).not.toMatch(/\.(JPG|jpeg)$/);

    // A responsive srcset means the viewer fetches only the size it needs.
    const srcset = await slide.getAttribute('srcset');
    expect((srcset ?? '').split(',').length).toBeGreaterThan(3);
  });

  test('can be opened by keyboard alone', async ({ page }) => {
    const tile = page.locator('main button[aria-label^="Open photograph"]').first();
    await tile.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.pswp--open')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.pswp--open')).toHaveCount(0);
  });
});
