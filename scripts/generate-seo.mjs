#!/usr/bin/env node
/**
 * Generates public/robots.txt and public/sitemap.xml.
 *
 *   SITE_URL=https://your-domain.com node scripts/generate-seo.mjs
 *   npm run seo -- --site-url=https://your-domain.com
 *
 * robots.txt is always written. A sitemap needs absolute URLs, so it is only
 * written once a production domain is supplied — inventing one would publish a
 * sitemap full of URLs that do not resolve, which is worse than having none.
 * See doc/DEPLOYMENT.md.
 */

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from './image-optimization/config.mjs';

const PUBLIC_DIR = path.join(ROOT, 'public');

const argUrl = process.argv
  .find((a) => a.startsWith('--site-url='))
  ?.split('=')
  .slice(1)
  .join('=');
const SITE_URL = (argUrl ?? process.env.SITE_URL ?? '').replace(/\/+$/, '');

/** Collection slugs, read from the curated data so the two never drift. */
async function collectionSlugs() {
  const source = await readFile(path.join(ROOT, 'src', 'data', 'photographs.ts'), 'utf8');
  const match = source.match(/export const collectionOrder = \[([^\]]+)\]/);
  if (!match) return [];
  return [...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

async function main() {
  const slugs = await collectionSlugs();

  const robots = [
    '# https://www.robotstxt.org/robotstxt.html',
    'User-agent: *',
    'Allow: /',
    '',
    '# Internal documentation and task tracking are not part of the site.',
    'Disallow: /doc/',
    '',
    ...(SITE_URL ? [`Sitemap: ${SITE_URL}/sitemap.xml`, ''] : []),
  ].join('\n');

  await writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robots, 'utf8');
  console.log('public/robots.txt written');

  if (!SITE_URL) {
    console.log(
      '\nNo SITE_URL supplied, so public/sitemap.xml was not written.\n' +
        'Once the production domain is live, run:\n' +
        '  npm run seo -- --site-url=https://your-domain.com\n' +
        'and set `seo.siteUrl` in src/config/site.ts so canonical tags match.',
    );
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const routes = [
    { loc: '/', priority: '1.0', changefreq: 'monthly' },
    { loc: '/work', priority: '0.9', changefreq: 'monthly' },
    ...slugs.map((slug) => ({
      loc: `/work/${slug}`,
      priority: '0.8',
      changefreq: 'monthly',
    })),
    { loc: '/about', priority: '0.7', changefreq: 'yearly' },
    { loc: '/contact', priority: '0.7', changefreq: 'yearly' },
    { loc: '/privacy', priority: '0.2', changefreq: 'yearly' },
  ];

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...routes.flatMap((r) => [
      '  <url>',
      `    <loc>${SITE_URL}${r.loc}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      `    <changefreq>${r.changefreq}</changefreq>`,
      `    <priority>${r.priority}</priority>`,
      '  </url>',
    ]),
    '</urlset>',
    '',
  ].join('\n');

  await writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemap, 'utf8');
  console.log(`public/sitemap.xml written with ${routes.length} URLs for ${SITE_URL}`);
}

await main();
