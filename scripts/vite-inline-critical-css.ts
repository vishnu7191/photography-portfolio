/**
 * Inlines the entry stylesheet into index.html.
 *
 * The site's main stylesheet is about 2 KB, but it is render-blocking: the
 * browser cannot paint until it has made a second round trip for it. On a
 * high-latency mobile connection that round trip costs far more than the bytes
 * do, and it sits directly in front of the hero photograph — the LCP element.
 *
 * So the stylesheet is moved into a <style> tag and its file dropped from the
 * bundle. Nothing else is touched: route-level CSS (the PhotoSwipe skin, for
 * instance) still loads as a separate, cacheable chunk when its route needs it.
 *
 * Only worth doing while the entry CSS stays small. The plugin refuses above
 * `maxBytes` rather than quietly bloating every HTML response.
 */

import type { Plugin } from 'vite';

export interface InlineCriticalCssOptions {
  /** Above this size the stylesheet is left as its own cacheable request. */
  maxBytes?: number;
}

export function inlineCriticalCss({ maxBytes = 24 * 1024 }: InlineCriticalCssOptions = {}): Plugin {
  return {
    name: 'kc-inline-critical-css',
    apply: 'build',
    enforce: 'post',

    generateBundle(_options, bundle) {
      const html = Object.values(bundle).find(
        (output) => output.type === 'asset' && output.fileName.endsWith('.html'),
      );
      if (!html || html.type !== 'asset' || typeof html.source !== 'string') return;

      let source = html.source;

      // Only entry CSS is render-blocking from index.html; lazily loaded
      // route CSS is referenced from its own chunk, not from here.
      const linkPattern = /<link[^>]+rel="stylesheet"[^>]*href="\/?([^"]+\.css)"[^>]*>/g;

      for (const match of [...source.matchAll(linkPattern)]) {
        const [tag, href] = match;
        const asset = bundle[href];

        if (!asset || asset.type !== 'asset' || typeof asset.source !== 'string') continue;

        const bytes = Buffer.byteLength(asset.source, 'utf8');
        if (bytes > maxBytes) {
          this.warn(
            `${href} is ${(bytes / 1024).toFixed(1)} KB, above the ${(maxBytes / 1024).toFixed(0)} KB inline limit — left as a separate request.`,
          );
          continue;
        }

        source = source.replace(tag, `<style>${asset.source}</style>`);
        delete bundle[href];
      }

      html.source = source;
    },
  };
}

export default inlineCriticalCss;
