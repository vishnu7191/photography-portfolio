import { expect, test } from '@playwright/test';
import { ROUTES, navigateTo, settlePage } from './helpers';

test.describe('SEO metadata', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'metadata is engine-independent');

  const expectations: Record<string, RegExp> = {
    '/': /Kalyan Chakaravarthi \| Fashion, Editorial & Portrait Photographer/,
    '/work': /^Work \| Kalyan Chakaravarthi$/,
    '/about': /^About \| Kalyan Chakaravarthi$/,
    '/contact': /^Contact \| Kalyan Chakaravarthi$/,
    '/privacy': /^Privacy Policy \| Kalyan Chakaravarthi$/,
    '/work/editorial-portraits': /^Editorial Portraits \| Kalyan Chakaravarthi$/,
  };

  for (const [route, title] of Object.entries(expectations)) {
    test(`${route} has the right title and metadata`, async ({ page }) => {
      await page.goto(route);
      await page.waitForTimeout(400);

      await expect(page).toHaveTitle(title);

      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.length ?? 0).toBeGreaterThan(50);

      for (const property of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type']) {
        const content = await page.locator(`meta[property="${property}"]`).getAttribute('content');
        expect(content, `${property} on ${route}`).toBeTruthy();
      }

      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        new RegExp(`${route.replace(/\//g, '\\/')}$`),
      );
    });
  }

  test('metadata tags are replaced on navigation, never duplicated', async ({ page }) => {
    await page.goto('/');
    await navigateTo(page, 'Work');
    await navigateTo(page, 'About');
    await page.waitForTimeout(500);

    await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
  });

  test('Person and ImageObject structured data is valid JSON-LD', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);

    const raw = await page.locator('script#kc-structured-data').textContent();
    expect(raw).toBeTruthy();

    const parsed = JSON.parse(raw as string) as Array<Record<string, unknown>>;
    expect(Array.isArray(parsed)).toBe(true);

    const person = parsed.find((entry) => entry['@type'] === 'Person');
    expect(person).toBeTruthy();
    expect(person?.name).toBe('Kalyan Chakaravarthi');
    expect(person?.jobTitle).toBe('Fashion, Editorial & Portrait Photographer');
    // Nothing invented: no address, no organisation, no awards.
    expect(person?.address).toBeUndefined();
    expect(person?.award).toBeUndefined();

    expect(parsed.filter((entry) => entry['@type'] === 'ImageObject').length).toBeGreaterThan(0);
  });

  test('robots.txt and the favicon are served', async ({ page, request }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain('User-agent: *');

    await page.goto('/');
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');

    const favicon = await request.get('/favicon.svg');
    expect(favicon.status()).toBe(200);
  });

  test('the document language is declared', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
  });
});

test.describe('performance characteristics', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'measured on one engine');

  test('the landing page does not download every photograph', async ({ page }) => {
    const imageBytes: Array<{ url: string; size: number }> = [];

    page.on('response', async (response) => {
      const type = response.headers()['content-type'] ?? '';
      if (!type.startsWith('image/')) return;
      try {
        const body = await response.body();
        imageBytes.push({ url: response.url(), size: body.length });
      } catch {
        // Response body may be unavailable if the request was cancelled.
      }
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);

    const total = imageBytes.reduce((sum, i) => sum + i.size, 0);

    // The full optimized library is tens of megabytes; an initial view must be
    // a tiny fraction of it.
    expect(total, `initial image payload ${(total / 1024).toFixed(0)} KB`).toBeLessThan(
      2.5 * 1024 * 1024,
    );
    expect(imageBytes.length).toBeLessThan(20);
  });

  test('no master photograph is ever requested', async ({ page }) => {
    const masters: string[] = [];
    page.on('request', (request) => {
      if (/assets-source|website_images/i.test(request.url())) masters.push(request.url());
    });

    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await settlePage(page);
    }

    expect(masters).toEqual([]);
  });

  test('cumulative layout shift stays within budget', async ({ page }) => {
    await page.goto('/work', { waitUntil: 'networkidle' });

    await page.evaluate(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as Array<{
          value: number;
          hadRecentInput: boolean;
        }>) {
          if (!entry.hadRecentInput) {
            (window as unknown as { __cls: number }).__cls += entry.value;
          }
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });

    await settlePage(page);
    await page.waitForTimeout(1200);

    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls, `CLS ${cls}`).toBeLessThan(0.1);
  });

  test('route chunks load on demand, not up front', async ({ page }) => {
    const scripts: string[] = [];
    page.on('response', (response) => {
      if (response.url().endsWith('.js')) scripts.push(response.url());
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    const initial = scripts.length;

    // The Privacy route is lazily loaded and should pull a new chunk.
    await page.goto('/privacy', { waitUntil: 'networkidle' });
    expect(scripts.length).toBeGreaterThan(initial);
    expect(scripts.some((url) => /Privacy/i.test(url))).toBe(true);
  });
});
