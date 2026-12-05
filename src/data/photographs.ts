/**
 * Curated photography metadata.
 *
 * This is the only file to edit when adding, re-categorising or re-ordering
 * work. Technical data (dimensions, variants, placeholders) comes from the
 * generated manifest and is merged in at module load.
 *
 * To add a photograph:
 *   1. Drop the master into assets-source/originals/
 *   2. Run `npm run images:optimize`
 *   3. Add an entry below keyed by the generated id (the slugified filename)
 *
 * A photograph with no entry here still appears, using safe fallbacks, so the
 * site never breaks when a file is added and the metadata is not yet written.
 */

import type { PhotographMeta } from '../types/photography';

/** Display order of collections on the Work page and in navigation. */
export const collectionOrder = [
  'studio-sessions',
  'editorial-portraits',
  'evening-luxe',
  'leather-goods',
  'modern-menswear',
] as const;

/**
 * Collections are named for the work itself, never for the people in the
 * photographs: models' names are not the photographer's to publish, and a
 * fashion portfolio is browsed by the kind of work, not by who was booked.
 */
export const collectionTitles: Record<string, string> = {
  'studio-sessions': 'Studio Sessions',
  'editorial-portraits': 'Editorial Portraits',
  'evening-luxe': 'Evening Luxe',
  'leather-goods': 'Leather Goods',
  'modern-menswear': 'Modern Menswear',
};

export const photographMeta: readonly PhotographMeta[] = [
  {
    id: 'main-landing-image',
    alt: 'Model in a black corset top and glossy black leather trousers seated on a stool against a dark studio backdrop, holding a black monogrammed shoulder bag.',
    category: 'fashion',
    collection: 'studio-sessions',
    featured: true,
    order: 1,
    caption: 'Leather and low light',
  },
  {
    id: '0y8a9708',
    alt: 'Model mid-stride in a cream shearling jacket over a navy sequinned skirt, carrying a pale blue structured tote against a white studio backdrop.',
    category: 'fashion',
    collection: 'studio-sessions',
    featured: true,
    order: 2,
  },
  {
    id: '0y8a1174',
    alt: 'Full-length studio portrait of a model walking forward in a lilac and cream paisley-print slip dress with a small white shoulder bag and white trainers.',
    category: 'fashion',
    collection: 'studio-sessions',
    order: 3,
  },
  {
    id: '0y8a0676',
    alt: "Studio composition of a deep red patent shoulder bag resting on a model's embellished denim jeans against a lilac backdrop.",
    category: 'commercial',
    collection: 'studio-sessions',
    order: 4,
  },

  {
    id: 'esha',
    alt: 'Close studio portrait of a model with a blunt fringe and silver spike earrings, framed by black feathered textures against a deep burgundy backdrop.',
    category: 'portrait',
    collection: 'editorial-portraits',
    featured: true,
    order: 1,
    caption: 'Burgundy',
  },
  {
    id: 'esha2',
    alt: 'Studio portrait of a model in a draped white top lifting both hands through dark wavy hair against a pale grey backdrop.',
    category: 'editorial',
    collection: 'editorial-portraits',
    featured: true,
    order: 2,
  },
  {
    id: 'esha-shoe',
    alt: 'Detail study of pointed black leather stiletto boots beneath a dark textured skirt against a white backdrop.',
    category: 'editorial',
    collection: 'editorial-portraits',
    order: 3,
  },

  {
    id: 'ana-red',
    alt: 'Studio portrait of a model in a red lace corset and cream shearling coat, long straight hair against a white backdrop.',
    category: 'fashion',
    collection: 'evening-luxe',
    featured: true,
    order: 1,
    caption: 'Lace and shearling',
  },
  {
    id: 'ana-blue',
    alt: 'Model in a sheer navy top and navy sequinned skirt presenting a pale blue structured handbag against a white studio backdrop.',
    category: 'commercial',
    collection: 'evening-luxe',
    order: 2,
  },

  {
    id: 'diya-1',
    alt: 'Studio portrait of a model with deep auburn hair in a white textured top, holding a navy leather top-handle bag.',
    category: 'portrait',
    collection: 'leather-goods',
    featured: true,
    order: 1,
  },
  {
    id: 'crop-1',
    alt: 'Cropped detail of a navy leather top-handle bag with a silver clasp and a jewelled elephant charm, held against a white textured top.',
    category: 'commercial',
    collection: 'leather-goods',
    order: 2,
  },
  {
    id: 'crop-4',
    alt: "Macro detail of a navy grained leather bag's polished silver turn-lock clasp.",
    category: 'commercial',
    collection: 'leather-goods',
    order: 3,
  },
  {
    id: 'diya',
    alt: 'Model in a floor-length burgundy dress and black platform heels carrying a dark brown grained leather tote against a pale blue backdrop.',
    category: 'commercial',
    collection: 'leather-goods',
    order: 4,
  },
  {
    id: 'brown-bag-1',
    alt: 'Close study of a dark brown grained leather tote with gold hardware and a padlock charm against a burgundy fabric backdrop.',
    category: 'commercial',
    collection: 'leather-goods',
    order: 5,
  },
  {
    id: 'brown-bag-3',
    alt: 'Detail of the gold nameplate and buckle hardware on a dark brown grained leather handbag.',
    category: 'commercial',
    collection: 'leather-goods',
    order: 6,
  },

  {
    id: 'rio',
    alt: 'Studio portrait of a model in a black leather jacket, cream knit top and a patterned retro tie against a pale backdrop.',
    category: 'portrait',
    collection: 'modern-menswear',
    featured: true,
    order: 1,
  },

  {
    id: 'kc-profile',
    alt: 'Portrait of Kalyan Chakaravarthi, fashion, editorial and portrait photographer.',
    category: 'portrait',
    collection: 'about',
    excludeFromGallery: true,
  },
];

/** The photographer's own portrait, used only on the About page. */
export const photographerPortraitId = 'kc-profile';

/** Drives the homepage hero. Must be a featured, gallery-visible photograph. */
export const heroPhotographId = 'main-landing-image';
