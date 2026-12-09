import type { Page } from '@playwright/test';

/** Every route the application serves. */
export const ROUTES = ['/', '/work', '/about', '/contact', '/privacy'] as const;

/**
 * Collections were removed and the portfolio is one page, but these URLs were
 * published and are still in the wild, so they must redirect rather than 404.
 */
export const RETIRED_COLLECTION_ROUTES = [
  '/work/studio-sessions',
  '/work/editorial-portraits',
  '/work/evening-luxe',
  '/work/leather-goods',
  '/work/modern-menswear',
] as const;

/**
 * Viewport widths the portfolio is verified at, covering small phones through
 * to large desktops. Heights are representative of each class of device.
 */
export const VIEWPORTS = [
  { width: 320, height: 568, label: 'small-phone' },
  { width: 360, height: 740, label: 'android-phone' },
  { width: 375, height: 667, label: 'iphone-se' },
  { width: 390, height: 844, label: 'iphone-14' },
  { width: 393, height: 852, label: 'pixel-7' },
  { width: 414, height: 896, label: 'iphone-plus' },
  { width: 430, height: 932, label: 'iphone-pro-max' },
  { width: 480, height: 800, label: 'large-phone' },
  { width: 768, height: 1024, label: 'tablet-portrait' },
  { width: 820, height: 1180, label: 'ipad-air' },
  { width: 1024, height: 768, label: 'tablet-landscape' },
  { width: 1280, height: 800, label: 'laptop' },
  { width: 1440, height: 900, label: 'desktop' },
  { width: 1536, height: 864, label: 'desktop-hd' },
  { width: 1920, height: 1080, label: 'desktop-fhd' },
  { width: 2560, height: 1440, label: 'desktop-qhd' },
] as const;

/**
 * Navigates using whichever navigation the viewport actually shows: the
 * desktop bar, or the hamburger menu on a phone.
 */
export async function navigateTo(
  page: Page,
  label: 'Fashion & Portrait' | 'About' | 'Contact',
): Promise<void> {
  const toggle = page.getByRole('button', { name: /open navigation menu/i });

  // The header has to exist before asking which navigation is on screen:
  // on a slower engine the app may not have mounted yet, and an absent
  // hamburger would be mistaken for a desktop viewport.
  await page.getByRole('banner').waitFor({ state: 'attached' });

  if (await toggle.isVisible()) {
    await toggle.click();
    const dialog = page.getByRole('dialog', { name: /site navigation/i });
    await dialog.getByRole('link', { name: label, exact: true }).click();
    return;
  }

  const bar = label === 'Contact' ? 'Contact and social' : 'Main';
  await page.getByRole('navigation', { name: bar }).getByRole('link', { name: label }).click();
}

/** Collects console errors and failed responses for the life of a page. */
export function watchForErrors(page: Page) {
  const errors: string[] = [];
  const failures: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    const failure = request.failure()?.errorText ?? 'unknown';
    // Navigation aborts during teardown are not product failures.
    if (failure.includes('ERR_ABORTED')) return;
    failures.push(`${request.url()} — ${failure}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });

  return { errors, failures };
}

/** True when the document is wider than its viewport. */
export async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => {
    const doc = document.documentElement;
    return doc.scrollWidth - doc.clientWidth;
  });
}

/**
 * Scrolls the page so lazy images load and scroll-triggered reveals fire.
 *
 * Waits for the routed page to actually mount first. Scrolling while a route
 * chunk is still in flight measures a page that does not exist yet, and the
 * numbers it produces (layout shift especially) describe the test's timing
 * rather than anything a visitor would experience.
 */
export async function settlePage(page: Page): Promise<void> {
  await page.waitForFunction(() => !document.querySelector('[aria-busy="true"]'), null, {
    timeout: 15_000,
  });

  await page.evaluate(async () => {
    const step = window.innerHeight * 0.7;
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    window.scrollTo(0, 0);
    await new Promise((resolve) => setTimeout(resolve, 250));
  });
  await page.waitForLoadState('networkidle');
}

/**
 * Reports genuinely broken photographs.
 *
 * "Broken" means the browser fetched the file and could not decode it, or an
 * image inside the viewport never loaded at all. Images the browser has
 * deliberately not requested yet — lazy slides sitting off to the side of the
 * mobile carousel, photographs far below the fold — are working exactly as
 * intended and are not failures.
 */
export async function brokenImages(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll('img')]
      .filter((img) => {
        const attempted = img.currentSrc !== '';
        if (attempted && img.complete && img.naturalWidth === 0) return true;

        // Anything on screen must have finished loading.
        const rect = img.getBoundingClientRect();
        const onScreen =
          rect.width > 0 &&
          rect.height > 0 &&
          rect.bottom > 0 &&
          rect.top < window.innerHeight &&
          rect.right > 0 &&
          rect.left < window.innerWidth;

        return onScreen && (!img.complete || img.naturalWidth === 0);
      })
      .map((img) => img.currentSrc || img.src || '(no src)'),
  );
}

/**
 * Checks that no photograph is being drawn at a different aspect ratio than it
 * was shot at — i.e. that nothing is stretched or squashed.
 */
export async function distortedImages(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll('img')]
      .filter((img) => {
        if (!img.complete || img.naturalWidth === 0) return false;
        const rect = img.getBoundingClientRect();
        if (rect.width < 4 || rect.height < 4) return false;
        const style = getComputedStyle(img);
        // `cover` and `contain` both preserve the ratio; `fill` would not.
        return !['cover', 'contain', 'scale-down', 'none'].includes(style.objectFit);
      })
      .map((img) => `${img.currentSrc} object-fit:${getComputedStyle(img).objectFit}`),
  );
}
