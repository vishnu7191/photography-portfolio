import { expect, test } from '@playwright/test';
import { ROUTES, settlePage } from './helpers';

/**
 * WebKit leaves links out of the Tab order unless macOS 'Full Keyboard Access'
 * is switched on. Assertions about a Tab *sequence* therefore describe that
 * platform's keyboard model, not this site, so they run on the engines that
 * use the standard model. The markup under test is identical everywhere, and
 * the non-sequence accessibility checks below run on every engine.
 */
const TAB_ORDER_REASON = 'WebKit leaves links out of the Tab order by default';

test.describe('accessibility', () => {
  test('the skip link is the first tab stop and moves focus to the content', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === 'webkit', TAB_ORDER_REASON);

    await page.goto('/');
    await page.keyboard.press('Tab');

    const text = await page.evaluate(() => document.activeElement?.textContent ?? '');
    expect(text).toMatch(/skip to photography/i);

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });

  test('every page has one h1 and a sensible heading order', async ({ page }) => {
    for (const route of ROUTES.filter((r) => r !== '/')) {
      await page.goto(route);
      await settlePage(page);

      const levels = await page
        .locator('h1, h2, h3, h4, h5, h6')
        .evaluateAll((els) => els.map((el) => Number(el.tagName[1])));

      expect(levels.filter((l) => l === 1).length, `h1 count on ${route}`).toBe(1);

      // No heading may skip more than one level below its predecessor.
      for (let i = 1; i < levels.length; i += 1) {
        expect(levels[i] - levels[i - 1], `heading jump on ${route}`).toBeLessThanOrEqual(1);
      }
    }
  });

  test('landmarks are present and labelled', async ({ page }) => {
    await page.goto('/work');
    // Wait for the lazily loaded route, or this counts the shell alone.
    await expect(page.getByRole('heading', { level: 1, name: 'Work' })).toBeVisible();

    // Assert on landmarks, not on tags. The Work page has its own <header>
    // for the page title, which is correct markup and is NOT a second banner:
    // a <header> inside <main> is exposed as generic, not as a landmark.
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(page.locator('main#main')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);

    // Multiple navigations on a page must each carry a distinguishing name.
    const names = await page
      .locator('nav')
      .evaluateAll((navs) => navs.map((n) => n.getAttribute('aria-label') ?? ''));
    expect(names.every((n) => n.length > 0)).toBe(true);
    expect(new Set(names).size).toBe(names.length);
  });

  test('all images carry alt text', async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route);
      await settlePage(page);

      const missing = await page
        .locator('img')
        .evaluateAll((imgs) =>
          imgs
            .filter((img) => img.getAttribute('alt') === null)
            .map((img) => (img as HTMLImageElement).currentSrc),
        );
      expect(missing, `images without alt on ${route}`).toEqual([]);
    }
  });

  test('focus is always visible', async ({ page }) => {
    await page.goto('/work');
    // Wait for real controls to exist: with only the skip link on the page,
    // WebKit has nothing it will Tab to.
    await page.getByRole('button', { name: 'Fashion', exact: true }).waitFor();

    // Reaching the control by keyboard is what makes :focus-visible apply —
    // a programmatic .focus() would not. Engines disagree about which element
    // the first Tab lands on, so step until focus leaves <body>.
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press('Tab');
      const left = await page.evaluate(() => document.activeElement !== document.body);
      if (left) break;
    }

    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const style = getComputedStyle(el);
      return {
        tag: el.tagName,
        width: style.outlineWidth,
        style: style.outlineStyle,
        color: style.outlineColor,
      };
    });

    expect(outline, 'nothing received keyboard focus').not.toBeNull();
    expect(parseFloat(outline!.width), `outline on ${outline!.tag}`).toBeGreaterThan(0);
    expect(outline!.style).not.toBe('none');
    // The accent gold, so focus is unmistakable on both ivory and black.
    expect(outline!.color).toBe('rgb(182, 155, 120)');
  });

  test('the mobile menu traps focus and restores it on close', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', TAB_ORDER_REASON);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const toggle = page.getByRole('button', { name: /open navigation menu/i });
    await toggle.click();

    const dialog = page.getByRole('dialog', { name: /site navigation/i });
    await expect(dialog).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');

    // Tabbing round the panel must never land outside it.
    for (let i = 0; i < 10; i += 1) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => {
        const panel = document.getElementById('kc-mobile-menu');
        return Boolean(panel && document.activeElement && panel.contains(document.activeElement));
      });
      expect(inside, `focus escaped the menu on tab ${i + 1}`).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await page.waitForTimeout(400);

    const refocused = await page.evaluate(
      () => document.activeElement?.getAttribute('aria-label') ?? '',
    );
    expect(refocused).toMatch(/navigation menu/i);
  });

  test('reduced motion is respected', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await settlePage(page);

    // Lenis must not take over scrolling.
    const lenisActive = await page.evaluate(() =>
      document.documentElement.classList.contains('lenis'),
    );
    expect(lenisActive).toBe(false);

    // Photographs must still be fully visible, not stuck mid-reveal.
    const faded = await page
      .locator('main img')
      .evaluateAll(
        (imgs) => imgs.filter((img) => Number(getComputedStyle(img).opacity) < 0.95).length,
      );
    expect(faded).toBe(0);
  });

  test('body text meets the AA contrast minimum on the ivory field', async ({ page }) => {
    await page.goto('/contact');

    const contrast = await page.evaluate(() => {
      const parse = (value: string) =>
        (value.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number) as [number, number, number];

      const channel = (c: number) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      const luminance = ([r, g, b]: [number, number, number]) =>
        0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

      const results: Array<{ text: string; ratio: number }> = [];
      for (const el of document.querySelectorAll('main p, main span, main a')) {
        const text = (el.textContent ?? '').trim();
        if (!text || text.length < 3) continue;
        const style = getComputedStyle(el as HTMLElement);
        if (style.visibility === 'hidden' || style.display === 'none') continue;

        const fg = luminance(parse(style.color));
        // Every text surface on this page is the ivory page background.
        const bg = luminance([248, 246, 241]);
        const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
        results.push({ text: text.slice(0, 40), ratio: Number(ratio.toFixed(2)) });
      }
      return results;
    });

    const failures = contrast.filter((c) => c.ratio < 4.5);
    expect(failures, JSON.stringify(failures)).toEqual([]);
  });
});
