/**
 * Person and ImageObject structured data.
 *
 * Emitted once for the whole application. Only facts that are actually
 * established are included — no invented address, organisation or awards.
 */

import { useEffect } from 'react';
import { site } from '../../config/site';
import { featuredPhotographs } from '../../data/gallery';

const SCRIPT_ID = 'kc-structured-data';

export function StructuredData() {
  useEffect(() => {
    const origin = site.seo.siteUrl || window.location.origin;

    const person = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: site.photographer.name,
      alternateName: site.brandNameShort,
      jobTitle: site.photographer.title,
      email: `mailto:${site.contact.email}`,
      telephone: site.contact.phone,
      url: origin,
      image: `${origin}${site.seo.ogImage}`,
      sameAs: [site.social.instagram.url],
      knowsAbout: ['Fashion photography', 'Editorial photography', 'Portrait photography'],
    };

    const images = featuredPhotographs.slice(0, 6).map((photo) => ({
      '@context': 'https://schema.org',
      '@type': 'ImageObject',
      contentUrl: `${origin}${photo.fallbackSrc}`,
      thumbnailUrl: `${origin}${photo.thumbnailSrc}`,
      width: photo.width,
      height: photo.height,
      caption: photo.alt,
      creator: { '@type': 'Person', name: site.photographer.name },
      creditText: site.brandName,
      copyrightNotice: `© ${site.photographer.name}`,
    }));

    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = SCRIPT_ID;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify([person, ...images]);
  }, []);

  return null;
}

export default StructuredData;
