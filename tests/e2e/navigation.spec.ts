import { expect, test } from '@playwright/test';
import { ROUTES, brokenImages, navigateTo, settlePage, watchForErrors } from './helpers';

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

    await navigateTo(page, 'Work');
    await expect(page).toHaveURL('/work');
    await expect(page.getByRole('heading', { level: 1, name: 'Work' })).toBeVisible();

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

  test('an unknown collection redirects to Work rather than erroring', async ({ page }) => {
    await page.goto('/work/not-a-real-collection');
    await expect(page).toHaveURL('/work');
  });

  test('collection pages are reachable from the homepage index', async ({ page }) => {
    await page.goto('/');
    await settlePage(page);

    const link = page.getByRole('link', { name: /Studio Sessions/i }).first();
    await link.scrollIntoViewIfNeeded();
    await link.click();

    await expect(page).toHaveURL('/work/studio-sessions');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Studio Sessions');
  });

  test('previous and next move between collections', async ({ page }) => {
    await page.goto('/work/editorial-portraits');
    const nav = page.getByRole('navigation', { name: 'Collection navigation' });
    await nav.getByRole('link').last().click();
    await expect(page).toHaveURL('/work/evening-luxe');
  });

  test('a direct hit on a deep route works, as does a refresh', async ({ page }) => {
    await page.goto('/work/leather-goods');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Leather Goods');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Leather Goods');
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
      await expect(link).toHaveAttribute(
        'href',
        'https://www.instagram.com/kalyan_bfa_photography/',
      );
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
