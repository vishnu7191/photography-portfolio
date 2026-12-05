/**
 * Per-route document metadata.
 *
 * A Vite SPA has no server renderer, so titles, descriptions, canonical URLs
 * and Open Graph tags are applied imperatively on navigation. Tags created
 * here are tracked and replaced rather than appended, so repeated navigation
 * never leaves duplicates behind.
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '../config/site';

export interface DocumentMeta {
  title: string;
  description?: string;
  /** Absolute or root-relative path to the sharing image. */
  image?: string;
  type?: 'website' | 'article' | 'profile';
  /** Set true on pages that should not be indexed. */
  noIndex?: boolean;
}

const MANAGED = 'data-kc-meta';

function setTag(selector: string, create: () => HTMLElement, apply: (el: HTMLElement) => void) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    el.setAttribute(MANAGED, '');
    document.head.appendChild(el);
  }
  apply(el);
}

function setMeta(key: 'name' | 'property', value: string, content: string) {
  setTag(
    `meta[${key}="${value}"]`,
    () => {
      const el = document.createElement('meta');
      el.setAttribute(key, value);
      return el;
    },
    (el) => el.setAttribute('content', content),
  );
}

export function useDocumentMeta(meta: DocumentMeta): void {
  const { pathname } = useLocation();
  const { title, description, image, type = 'website', noIndex = false } = meta;

  useEffect(() => {
    const fullTitle = title === site.seo.title ? title : `${title} | ${site.seo.shortTitle}`;
    const desc = description ?? site.seo.description;
    const origin = site.seo.siteUrl || window.location.origin;
    const url = `${origin}${pathname}`;
    const ogImage = `${origin}${image ?? site.seo.ogImage}`;

    document.title = fullTitle;

    setMeta('name', 'description', desc);
    setMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', ogImage);
    setMeta('property', 'og:site_name', site.brandName);
    setMeta('property', 'og:locale', site.seo.locale);

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', desc);
    setMeta('name', 'twitter:image', ogImage);

    setTag(
      'link[rel="canonical"]',
      () => {
        const el = document.createElement('link');
        el.setAttribute('rel', 'canonical');
        return el;
      },
      (el) => el.setAttribute('href', url),
    );
  }, [title, description, image, type, noIndex, pathname]);
}
