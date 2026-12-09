/** Site navigation. Deliberately short — four destinations, nothing else. */

import { instagramHref } from '../config/site';

export interface NavItem {
  readonly label: string;
  readonly to: string;
  readonly external?: boolean;
}

/**
 * The portfolio section's display name. The route stays `/work` — renaming it
 * would break every link already published, including the live sitemap — so
 * the label and the path are deliberately allowed to differ. Import this
 * rather than writing the words out again.
 */
export const workLabel = 'Fashion & Portrait';

export const routes = {
  home: '/',
  work: '/work',
  collection: (slug: string) => `/work/${slug}`,
  about: '/about',
  contact: '/contact',
  privacy: '/privacy',
} as const;

/** Left of the centred monogram on desktop. */
export const primaryNav: readonly NavItem[] = [
  { label: workLabel, to: routes.work },
  { label: 'About', to: routes.about },
];

/** Right of the centred monogram on desktop. */
export const secondaryNav: readonly NavItem[] = [
  { label: 'Contact', to: routes.contact },
  { label: 'Instagram', to: instagramHref, external: true },
];

export const allNav: readonly NavItem[] = [...primaryNav, ...secondaryNav];

/**
 * The full-screen mobile menu. It leads with Home, because unlike the desktop
 * bar there is no visible monogram to tap once the overlay is open.
 */
export const mobileNav: readonly NavItem[] = [
  { label: 'Home', to: routes.home },
  ...primaryNav,
  ...secondaryNav,
];
