import { expect, test, type Page } from '@playwright/test';
import { settlePage } from './helpers';

/**
 * Synthesises a right-to-left swipe.
 *
 * PhotoSwipe binds pointer events and only treats a drag as a swipe when it
 * reports `pointerType: 'touch'`. Playwright's mouse helpers report `'mouse'`,
 * which the gallery correctly ignores, so the gesture has to be dispatched
 * directly to exercise the real code path.
 */
async function swipeLeft(page: Page, selector: string): Promise<void> {
  await page.evaluate(async (sel) => {
    const element = document.querySelector(sel);
    if (!element) throw new Error(`No element matching ${sel}`);

    const rect = element.getBoundingClientRect();
    const y = Math.round(rect.top + rect.height / 2);
    const startX = Math.round(rect.left + rect.width * 0.85);
    const endX = Math.round(rect.left + rect.width * 0.15);

    const fire = (type: string, x: number) => {
      element.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 1,
          pointerType: 'touch',
          isPrimary: true,
          clientX: x,
          clientY: y,
          bubbles: true,
          cancelable: true,
          buttons: type === 'pointerup' ? 0 : 1,
        }),
      );
    };

    fire('pointerdown', startX);
    const steps = 14;
    for (let i = 1; i <= steps; i += 1) {
      fire('pointermove', Math.round(startX + ((endX - startX) * i) / steps));
      await new Promise((resolve) => setTimeout(resolve, 16));
    }
    fire('pointerup', endX);
  }, selector);
}

test.describe('touch interactions', () => {
  test.skip(({ isMobile }) => !isMobile, 'touch-only behaviour');

  test('the viewer opens from a tap, swipes, and closes from a tap', async ({ page }) => {
    await page.goto('/work');
    await settlePage(page);

    await page.locator('main button[aria-label^="Open photograph"]').first().tap();
    await page.waitForSelector('.pswp--open', { timeout: 10_000 });
    await page.waitForTimeout(900);

    const counter = page.locator('.pswp__counter');
    const first = await counter.textContent();

    await swipeLeft(page, '.pswp__container');
    await page.waitForTimeout(900);
    expect(await counter.textContent()).not.toBe(first);

    await page.getByRole('button', { name: /close photograph viewer/i }).tap();
    await expect(page.locator('.pswp--open')).toHaveCount(0);
  });

  test('pinch-to-zoom is available in the viewer', async ({ page }) => {
    await page.goto('/work');
    await settlePage(page);

    await page.locator('main button[aria-label^="Open photograph"]').first().tap();
    await page.waitForSelector('.pswp--open', { timeout: 10_000 });

    // PhotoSwipe advertises its zoom capability through this class; without it
    // neither pinch nor tap-to-zoom is wired up.
    await expect(page.locator('.pswp')).toHaveClass(/pswp--zoom-allowed/);
  });

  // The landing page's "Selected work" carousel was removed, and this is
  // where its swipe test used to sit. The viewer's own swipe navigation,
  // which is what a visitor actually swipes on a phone, is covered above.

  test('the mobile menu opens and closes by tap', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: /open navigation menu/i }).tap();
    const dialog = page.getByRole('dialog', { name: /site navigation/i });
    await expect(dialog).toBeVisible();

    await page.getByRole('button', { name: /close navigation menu/i }).tap();
    await expect(dialog).toHaveCount(0);
  });

  test('the landing page introduces no horizontal overflow on a phone', async ({ page }) => {
    await page.goto('/');
    await settlePage(page);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
