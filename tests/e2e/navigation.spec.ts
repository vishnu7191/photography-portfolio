import { expect, test } from '@playwright/test';
import {
  RETIRED_COLLECTION_ROUTES,
  ROUTES,
  brokenImages,
  navigateTo,
  settlePage,
  watchForErrors,
} from './helpers';

test.describe('routing and navigation', () => {
  for (const route of ROUTES) {
    test(`${route} loads cleanly`, async ({ page }) => {
      const { errors, failures } = watchForErrors(page);

      const response = await page.goto(route, { waitUntil: 'networkidle' });
      expect(response?.status(), `HTTP status for ${route}`).toBeLessThan(400);

      // Exactly one h1 per page keeps the document outline correct.
      await expect(page.locator('h1')).toHaveCount(1);

      await settlePage(page);

      expect(await brokenImages(page), `broken images on ${route}`).toEqual([]);
      expect(errors, `console errors on ${route}`).toEqual([]);
      expect(failures, `failed requests on ${route}`).toEqual([]);
    });
  }

  test('the monogram returns to the homepage', async ({ page }) => {
    await page.goto('/about');
    await page.getByRole('link', { name: /home$/i }).first().click();
    await expect(page).toHaveURL('/');
  });

  test('main navigation reaches every destination', async ({ page }) => {
    await page.goto('/');

    await navigateTo(page, 'Fashion & Portrait');
    await expect(page).toHaveURL('/work');
    await expect(page.getByRole('heading', { level: 1, name: 'Fashion & Portrait' })).toBeVisible();

    await navigateTo(page, 'About');
    await expect(page).toHaveURL('/about');
    await expect(
      page.getByRole('heading', { level: 1, name: 'KALYAN CHAKARAVARTHI' }),
    ).toBeVisible();

    await navigateTo(page, 'Contact');
    await expect(page).toHaveURL('/contact');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('create together');
  });

  test('an unknown route renders the custom 404 and is not indexed', async ({ page }) => {
    await page.goto('/this-route-does-not-exist');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('This frame is empty');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('every retired collection URL redirects to the portfolio', async ({ page }) => {
    for (const route of [...RETIRED_COLLECTION_ROUTES, '/work/not-a-real-collection']) {
      await page.goto(route);
      await expect(page, `${route} should redirect`).toHaveURL('/work');
    }
  });

  test('a homepage photograph opens the viewer, not another page', async ({ page }) => {
    await page.goto('/');
    await settlePage(page);

    // The sliding strip is the only set of photographs on the landing page.
    // Its second run is aria-hidden, so the accessible-name query only ever
    // matches the real one.
    const section = page.getByRole('region', { name: 'A moving selection from the portfolio' });
    await section.scrollIntoViewIfNeeded();

    // The strip slides continuously, and Playwright will not click a target
    // whose box is still moving. Hovering pauses it — which is exactly what a
    // visitor's pointer does before they click — so hover the strip and let
    // the animation come to rest before going for a photograph.
    await section.hover();
    await page.waitForTimeout(400);

    const frame = section.getByRole('button', { name: /^Open photograph/ }).first();
    await frame.click();

    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page).toHaveURL('/');
  });

  test('a direct hit on a deep route works, as does a refresh', async ({ page }) => {
    await page.goto('/work');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fashion & Portrait');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fashion & Portrait');
  });

  test('scroll position resets on navigation', async ({ page }) => {
    await page.goto('/work');
    await page.evaluate(() => window.scrollTo(0, 1500));
    await page.waitForTimeout(600);

    await navigateTo(page, 'About');
    await expect(page).toHaveURL('/about');
    await page.waitForTimeout(600);

    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(60);
  });

  test('every internal link resolves', async ({ page }) => {
    const seen = new Set<string>();

    for (const route of ROUTES) {
      await page.goto(route);
      // Lazily loaded routes have no links until they mount.
      await page.locator('footer').waitFor();
      const hrefs = await page
        .locator('a[href^="/"]')
        .evaluateAll((links) => links.map((l) => l.getAttribute('href') ?? ''));
      hrefs.filter(Boolean).forEach((href) => seen.add(href));
    }

    expect(seen.size).toBeGreaterThan(0);

    for (const href of seen) {
      const response = await page.goto(href);
      expect(response?.status(), `status for ${href}`).toBeLessThan(400);
      // A valid internal link must never land on the 404 page.
      await expect(page.getByText('This frame is empty')).toHaveCount(0);
    }
  });
});

test.describe('external links', () => {
  test('Instagram opens in a new tab with safe rel attributes', async ({ page }) => {
    await page.goto('/contact');
    // /contact is a lazily loaded route; wait for it to mount before querying.
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const links = page.locator('a[href*="instagram.com"]');
    expect(await links.count()).toBeGreaterThan(0);

    for (let i = 0; i < (await links.count()); i += 1) {
      const link = links.nth(i);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
      await expect(link).toHaveAttribute('rel', /noreferrer/);
      await expect(link).toHaveAttribute('href', 'https://www.instagram.com/k_c.photography._/');
    }
  });

  test('email and telephone links use the correct schemes', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await expect(page.locator('a[href^="mailto:"]').first()).toHaveAttribute(
      'href',
      'mailto:vemulakalyanchakaravarthi@gmail.com',
    );
    await expect(page.locator('a[href^="tel:"]').first()).toHaveAttribute(
      'href',
      'tel:+447721554623',
    );
  });
});
