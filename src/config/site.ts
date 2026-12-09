/**
 * Single source of truth for brand, photographer and site-wide information.
 *
 * Nothing in this file may be duplicated inside components. Import from here.
 */

export const site = {
  brandName: 'KALYAN CHAKARAVARTHI',
  brandNameShort: 'Kalyan Chakaravarthi',
  monogram: 'KC',
  photographer: {
    /**
     * The name the photographer works under, and the one used everywhere the
     * site credits the work. The email address keeps the longer spelling
     * because that is the real mailbox.
     */
    name: 'Kalyan Chakaravarthi',
    /** Uppercase display lockup, used where the name is the headline. */
    nameDisplay: 'KALYAN CHAKARAVARTHI',
    title: 'Fashion, Editorial & Portrait Photographer',
  },
  contact: {
    email: 'vemulakalyanchakaravarthi@gmail.com',
    phone: '+44 7721554623',
    /** E.164, used for the tel: href. */
    phoneHref: '+447721554623',
  },
  social: {
    instagram: {
      handle: '@vemulakalyanchakravarthi',
      url: 'https://www.instagram.com/vemulakalyanchakravarthi/',
    },
  },
  seo: {
    title: 'Kalyan Chakaravarthi | Fashion, Editorial & Portrait Photographer',
    shortTitle: 'Kalyan Chakaravarthi',
    description:
      'Fashion, editorial and portrait photography by Kalyan Chakaravarthi. A curated portfolio of studio and editorial imagery exploring lighting, composition, styling and expression.',
    /**
     * Set this to the production origin once a domain is live. Leaving it
     * empty keeps canonical tags and the sitemap relative-safe rather than
     * pointing at an invented address.
     */
    siteUrl: 'https://kalyanchakaravarthi.vercel.app',
    locale: 'en_GB',
    ogImage: '/og-image.jpg',
  },
  legal: {
    /** First year of publication, used by the footer copyright range. */
    inceptionYear: 2025,
  },
} as const;

export const mailtoHref = `mailto:${site.contact.email}`;
export const telHref = `tel:${site.contact.phoneHref}`;
export const instagramHref = site.social.instagram.url;

export type Site = typeof site;
