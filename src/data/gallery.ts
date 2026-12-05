/**
 * Derived photography model.
 *
 * Merges the generated technical manifest with the curated metadata and
 * exposes everything the gallery, collection pages and viewer need. All
 * lookups are computed once at module load — the data set is small and static.
 */

import { generatedImages } from './generated/image-manifest';
import {
  collectionOrder,
  collectionTitles,
  heroPhotographId,
  photographMeta,
  photographerPortraitId,
} from './photographs';
import type {
  CategoryFilter,
  Collection,
  GeneratedImage,
  Photograph,
  PhotographMeta,
  PhotographyCategory,
} from '../types/photography';

const CATEGORY_LABELS: Record<PhotographyCategory, string> = {
  fashion: 'Fashion',
  editorial: 'Editorial',
  portrait: 'Portrait',
  commercial: 'Commercial',
  conceptual: 'Conceptual',
};

const metaById = new Map<string, PhotographMeta>(photographMeta.map((m) => [m.id, m]));

/**
 * Fallback metadata for a photograph that exists on disk but has no curated
 * entry yet. Keeps new drops visible rather than silently missing.
 */
function fallbackMeta(image: GeneratedImage): Omit<PhotographMeta, 'id'> {
  return {
    alt: `Photograph by Kalyan Chakaravarthi — ${image.originalFile.replace(/\.[^.]+$/, '')}`,
    category: 'fashion',
    collection: 'studio-sessions',
    order: 999,
  };
}

function merge(image: GeneratedImage): Photograph {
  const meta = metaById.get(image.id);
  const { id: _id, ...rest } = meta ?? { id: image.id, ...fallbackMeta(image) };
  return { ...image, ...rest };
}

const byOrder = (a: Photograph, b: Photograph) =>
  (a.order ?? 999) - (b.order ?? 999) || a.id.localeCompare(b.id);

/** Every photograph, including ones hidden from the public gallery. */
export const allPhotographs: readonly Photograph[] = generatedImages.map(merge);

const photographById = new Map(allPhotographs.map((p) => [p.id, p]));

/** Public gallery set, in curated collection-then-order sequence. */
export const photographs: readonly Photograph[] = collectionOrder
  .flatMap((slug) =>
    allPhotographs.filter((p) => !p.excludeFromGallery && p.collection === slug).sort(byOrder),
  )
  .concat(
    // Any photograph whose collection is not in collectionOrder still appears,
    // appended after the curated collections.
    allPhotographs
      .filter(
        (p) =>
          !p.excludeFromGallery && !(collectionOrder as readonly string[]).includes(p.collection),
      )
      .sort(byOrder),
  );

export function getPhotograph(id: string): Photograph | undefined {
  return photographById.get(id);
}

export const photographerPortrait = photographById.get(photographerPortraitId);

export const heroPhotograph: Photograph =
  photographById.get(heroPhotographId) ?? (photographs[0] as Photograph);

/** Featured work drives the homepage composition. */
export const featuredPhotographs: readonly Photograph[] = photographs.filter((p) => p.featured);

/** Collections that actually contain photographs, in curated order. */
export const collections: readonly Collection[] = (() => {
  const slugs = [
    ...collectionOrder,
    ...new Set(
      photographs
        .map((p) => p.collection)
        .filter((slug) => !(collectionOrder as readonly string[]).includes(slug)),
    ),
  ];

  return slugs
    .map((slug): Collection | null => {
      const items = photographs.filter((p) => p.collection === slug).sort(byOrder);
      if (items.length === 0) return null;

      // A collection's category is whichever category appears most often in it.
      const tally = new Map<PhotographyCategory, number>();
      for (const item of items) tally.set(item.category, (tally.get(item.category) ?? 0) + 1);
      const category = [...tally.entries()].sort((a, b) => b[1] - a[1])[0][0];

      const cover = items.find((p) => p.featured) ?? items[0];

      return {
        slug,
        title: collectionTitles[slug] ?? slug.replace(/-/g, ' '),
        category,
        photographs: items,
        cover,
        count: items.length,
      } satisfies Collection;
    })
    .filter((c): c is Collection => c !== null);
})();

export function getCollection(slug: string): Collection | undefined {
  return collections.find((c) => c.slug === slug);
}

/** Only categories with at least one photograph are offered as filters. */
export const categoryFilters: readonly CategoryFilter[] = (() => {
  const tally = new Map<PhotographyCategory, number>();
  for (const photo of photographs) tally.set(photo.category, (tally.get(photo.category) ?? 0) + 1);

  const ordered: PhotographyCategory[] = [
    'fashion',
    'editorial',
    'portrait',
    'commercial',
    'conceptual',
  ];

  return [
    { id: 'all' as const, label: 'All Work', count: photographs.length },
    ...ordered
      .filter((id) => (tally.get(id) ?? 0) > 0)
      .map((id) => ({ id, label: CATEGORY_LABELS[id], count: tally.get(id) as number })),
  ];
})();

export function filterByCategory(
  items: readonly Photograph[],
  category: PhotographyCategory | 'all',
): readonly Photograph[] {
  return category === 'all' ? items : items.filter((p) => p.category === category);
}

export const categoryLabel = (category: PhotographyCategory) => CATEGORY_LABELS[category];

/** Aggregate optimization figures, surfaced in the docs and test report. */
export const libraryStats = {
  photographs: photographs.length,
  collections: collections.length,
  originalBytes: allPhotographs.reduce((sum, p) => sum + p.bytes.original, 0),
  optimizedBytes: allPhotographs.reduce((sum, p) => sum + p.bytes.optimizedTotal, 0),
} as const;
