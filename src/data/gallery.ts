/**
 * Derived photography model.
 *
 * Merges the generated technical manifest with the curated metadata and
 * exposes everything the gallery and the viewer need. All lookups are
 * computed once at module load — the data set is small and static.
 *
 * There are no collections and no category filters. The portfolio is a single
 * sequence, ordered by `order` in photographs.ts, and that sequence is what
 * every surface renders: the gallery, the marquee, the carousel and the
 * viewer's previous/next.
 */

import { generatedImages } from './generated/image-manifest';
import {
  compositionIds,
  heroPhotographId,
  photographMeta,
  photographerPortraitId,
} from './photographs';
import type { GeneratedImage, Photograph, PhotographMeta } from '../types/photography';

const metaById = new Map<string, PhotographMeta>(photographMeta.map((m) => [m.id, m]));

/**
 * Fallback metadata for a photograph that exists on disk but has no curated
 * entry yet. Keeps new drops visible rather than silently missing, and sorts
 * them to the end rather than into the middle of a composed sequence.
 */
function fallbackMeta(image: GeneratedImage): Omit<PhotographMeta, 'id'> {
  return {
    alt: `Photograph by Kalyan Chakaravarthi — ${image.originalFile.replace(/\.[^.]+$/, '')}`,
    category: 'fashion',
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

/** The public portfolio, in curated order. This is the sequence. */
export const photographs: readonly Photograph[] = allPhotographs
  .filter((p) => !p.excludeFromGallery)
  .sort(byOrder);

export function getPhotograph(id: string): Photograph | undefined {
  return photographById.get(id);
}

export const photographerPortrait = photographById.get(photographerPortraitId);

export const heroPhotograph: Photograph =
  photographById.get(heroPhotographId) ?? (photographs[0] as Photograph);

/** Featured work drives the homepage carousel. */
export const featuredPhotographs: readonly Photograph[] = photographs.filter((p) => p.featured);

/**
 * The homepage's floating composition, in placement order. Curated by id, so
 * a missing or renamed photograph drops out of the arrangement rather than
 * silently substituting a different one.
 */
export const compositionPhotographs: readonly Photograph[] = compositionIds
  .map((id) => photographById.get(id))
  .filter((p): p is Photograph => p !== undefined && !p.excludeFromGallery);

/** Aggregate optimization figures, surfaced in the docs and test report. */
export const libraryStats = {
  photographs: photographs.length,
  originalBytes: allPhotographs.reduce((sum, p) => sum + p.bytes.original, 0),
  optimizedBytes: allPhotographs.reduce((sum, p) => sum + p.bytes.optimizedTotal, 0),
} as const;
