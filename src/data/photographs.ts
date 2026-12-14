/**
 * Curated photography metadata.
 *
 * This is the only file to edit when adding, re-describing or re-ordering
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
 *
 * There are no collections and no categories-as-navigation. The portfolio is
 * one sequence, and `order` below is that sequence — the only thing deciding
 * what a visitor sees first, second and last.
 *
 * The order is built by shoot: each group opens on the figure and closes on
 * the detail, and the groups are interleaved so that a wide frame breaks up
 * runs of tall ones. The justified layout packs rows from this order, so
 * changing a number here changes the shape of the page.
 */

import type { PhotographMeta } from '../types/photography';

export const photographMeta: readonly PhotographMeta[] = [
  // ---------------------------------------------------------------- leather
  {
    id: 'main-landing-image',
    alt: 'Model in a black corset top and glossy black leather trousers seated on a stool against a dark studio backdrop, holding a black monogrammed shoulder bag.',
    category: 'fashion',
    featured: true,
    order: 1,
    caption: 'Leather and low light',
  },

  // ------------------------------------------------------- white studio set
  {
    id: 'esha2',
    alt: 'Studio portrait of a model in a draped white top lifting both hands through dark wavy hair against a pale grey backdrop.',
    category: 'portrait',
    featured: true,
    order: 2,
  },
  {
    id: 'esha',
    alt: 'Close studio portrait of a model with a blunt fringe and silver spike earrings, framed by black feathered textures against a deep burgundy backdrop.',
    category: 'portrait',
    featured: true,
    order: 3,
    caption: 'Burgundy',
  },
  {
    id: 'esha-shoe',
    alt: 'Detail study of pointed black leather stiletto boots beneath a dark textured skirt against a white backdrop.',
    category: 'fashion',
    order: 4,
  },
  {
    id: 'esha-3-3',
    alt: 'Wide detail of a black monogram-embossed leather bag, a hand with deep red nails resting across its strap.',
    category: 'commercial',
    order: 5,
  },

  // ------------------------------------------------------------ lilac floor
  {
    id: '0y8a1174',
    alt: 'Full-length studio portrait of a model walking forward in a lilac and cream paisley-print slip dress with a small white shoulder bag and white trainers.',
    category: 'fashion',
    featured: true,
    order: 6,
  },
  {
    id: '0y8a9708',
    alt: 'Model mid-stride in a cream shearling jacket over a navy sequinned skirt, carrying a pale blue structured tote against a white studio backdrop.',
    category: 'fashion',
    featured: true,
    order: 7,
  },

  // ------------------------------------------------- denim and the red bag
  {
    id: '0y8a0714-2',
    alt: 'Full-length studio portrait of a model in a sheer black mesh top and wide-leg embellished denim jeans, carrying a deep red patent shoulder bag against a lilac backdrop.',
    category: 'fashion',
    featured: true,
    order: 8,
  },
  {
    id: '0y8a0676',
    alt: "Studio composition of a deep red patent shoulder bag resting on a model's embellished denim jeans against a lilac backdrop.",
    category: 'commercial',
    order: 9,
    // Withdrawn from the public sequence. The master stays in
    // assets-source/originals/, so putting it back is a one-line change.
    excludeFromGallery: true,
  },
  {
    id: 'untitled-6',
    alt: 'A deep red patent shoulder bag hanging from its strap against wide-leg embellished denim jeans, lit against a lilac backdrop.',
    category: 'commercial',
    order: 10,
  },
  {
    id: '0y8a0714-6',
    alt: 'Wide detail of a deep red patent shoulder bag held close against wide-leg embellished denim jeans.',
    category: 'commercial',
    order: 11,
  },

  // --------------------------------------------------- navy sequin and blue
  {
    id: 'ana-blue',
    alt: 'Model in a sheer navy top and navy sequinned skirt presenting a pale blue structured handbag against a white studio backdrop.',
    category: 'commercial',
    order: 12,
  },
  {
    id: 'ana-blue-1',
    alt: 'Model in a sheer navy mesh top and navy sequinned skirt holding a pale blue structured handbag with both hands against a white studio backdrop.',
    category: 'commercial',
    featured: true,
    order: 13,
  },
  {
    id: 'ana-blue-2',
    alt: 'Wide detail of a pale blue structured handbag with dark leather handles, held against a navy sequinned skirt.',
    category: 'commercial',
    order: 14,
  },

  // ------------------------------------------------------ black knit column
  {
    id: 'ana-bb',
    alt: 'Full-length studio portrait of a model in a fitted black long-sleeved maxi dress with a small monogrammed crossbody bag at the hip, against a white backdrop.',
    category: 'fashion',
    order: 15,
  },
  {
    id: 'ana-bb-2',
    alt: 'Wide detail of a small monogrammed brown leather crossbody bag worn at the hip over a black knit dress.',
    category: 'commercial',
    order: 16,
  },

  // ------------------------------------------------------ navy leather bag
  {
    id: 'diya-1',
    alt: 'Studio portrait of a model with deep auburn hair in a white textured top, holding a navy leather top-handle bag.',
    category: 'portrait',
    featured: true,
    order: 17,
  },
  {
    id: 'diya-2',
    alt: 'Cropped detail of a navy leather top-handle bag with a silver clasp and a jewelled elephant charm, held against a white textured top.',
    category: 'commercial',
    order: 18,
  },
  {
    id: 'diya-3',
    alt: "Macro detail of a navy grained leather bag's polished silver turn-lock clasp.",
    category: 'commercial',
    order: 19,
  },

  // ----------------------------------------------------- brown grained tote
  {
    id: 'diya',
    alt: 'Model in a floor-length burgundy dress and black platform heels carrying a dark brown grained leather tote against a pale backdrop.',
    category: 'commercial',
    order: 20,
  },
  {
    id: 'brown-bag-1',
    alt: 'Close study of a dark brown grained leather tote with gold hardware and a padlock charm against a burgundy fabric backdrop.',
    category: 'commercial',
    order: 21,
  },
  {
    id: 'brown-bag-3',
    alt: 'Detail of the gold nameplate and buckle hardware on a dark brown grained leather handbag.',
    category: 'commercial',
    order: 22,
  },

  // ----------------------------------------------------------- menswear set
  {
    id: 'rio',
    alt: 'Studio portrait of a model in a black leather jacket, cream knit top and a patterned retro tie against a pale backdrop.',
    category: 'portrait',
    order: 23,
    // Withdrawn from the public sequence; the master is kept.
    excludeFromGallery: true,
  },
  {
    id: 'rio-watch',
    alt: 'Studio portrait of a model in a tan trench coat over a cream knit, fastening a silver bracelet watch against a warm beige backdrop.',
    category: 'portrait',
    featured: true,
    order: 24,
  },
  {
    id: 'rio-watch-1',
    alt: 'Close study of a silver bracelet watch on a wrist emerging from the cuff of a tan trench coat.',
    category: 'commercial',
    order: 25,
  },
  {
    id: 'rio-watch-2',
    alt: 'Macro detail of a square-faced silver bracelet watch worn over a cream knit cuff beneath a tan trench coat.',
    category: 'commercial',
    order: 26,
    // Withdrawn from the public sequence; the master is kept.
    excludeFromGallery: true,
  },

  // ------------------------------------------------- not in the public set
  {
    id: 'kc-profile-studio',
    alt: 'The photographer at work in the studio, raising a long telephoto lens to his eye beside a lighting stand and a tethered monitor.',
    category: 'portrait',
    excludeFromGallery: true,
  },
  // The previous About portrait. It keeps an entry, and keeps the exclusion,
  // because a master with no entry here falls back into the public sequence.
  {
    id: 'kc-profile',
    alt: 'Portrait of Kalyan Chakaravarthi, fashion and portrait photographer.',
    category: 'portrait',
    excludeFromGallery: true,
  },
];

/** The photographer's own portrait, used only on the About page. */
export const photographerPortraitId = 'kc-profile-studio';

/** Drives the homepage hero. Must be a featured, gallery-visible photograph. */
export const heroPhotographId = 'main-landing-image';
