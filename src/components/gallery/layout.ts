/**
 * Justified editorial layout engine.
 *
 * Photographs are packed into rows that each fill the full content width at a
 * single shared height. Because every photograph keeps its own aspect ratio,
 * wider work naturally claims more horizontal space and portrait work keeps
 * its vertical composition — without any photograph being stretched, squashed
 * or force-cropped, and without the ragged holes a fixed-cell grid produces.
 *
 * The layout is computed from aspect ratios alone. Nothing is measured in the
 * DOM, so there is no layout shift, no ResizeObserver and no reflow loop, and
 * the result is identical on the server, in tests and in the browser.
 *
 * Inside a row each photograph is a flex child with `flex-grow` set to its
 * aspect ratio and `flex-basis: 0`. Free space (content width minus gaps) is
 * therefore split in proportion to the ratios, which makes every photograph in
 * the row exactly the same height:
 *
 *   width_i  = free x ratio_i / Σratio
 *   height_i = width_i / ratio_i = free / Σratio     (identical for all i)
 *
 * DOM order always matches visual order, so keyboard and screen-reader users
 * traverse the work in the curated sequence.
 */

import type { Orientation, Photograph } from '../../types/photography';

export interface GalleryRow {
  readonly items: readonly Photograph[];
  /** Σ of the row's aspect ratios. Row height = freeWidth / ratioSum. */
  readonly ratioSum: number;
  /** Each photograph's share of the row's free width, 0–1. */
  readonly fractions: readonly number[];
  /**
   * Position of this row's first photograph in the flat list. The viewer is
   * opened by flat index, so it must match what the visitor sees.
   */
  readonly startIndex: number;
}

/**
 * How many of the row's column slots a photograph claims.
 *
 * Panoramic work always takes a row to itself. Landscape work takes two slots
 * on wide screens, and a whole row where two columns would leave a portrait
 * neighbour uncomfortably narrow.
 */
export function slotCost(orientation: Orientation, columns: number): number {
  if (columns <= 1) return 1;
  if (orientation === 'panoramic') return columns;
  if (orientation === 'landscape') return columns <= 2 ? columns : 2;
  return 1;
}

/** Column count per viewport, per doc/RESPONSIVE_GUIDELINES.md. */
export function columnsForWidth(width: number): number {
  if (width < 480) return 1;
  if (width < 768) return 2;
  if (width < 1024) return 2;
  if (width < 1600) return 3;
  return 4;
}

export function buildRows(
  photographs: readonly Photograph[],
  columns: number,
): readonly GalleryRow[] {
  const rows: GalleryRow[] = [];
  let current: Photograph[] = [];
  let cost = 0;
  let placed = 0;

  const flush = () => {
    if (current.length === 0) return;
    const ratios = current.map((p) => p.aspectRatio);
    const ratioSum = ratios.reduce((a, b) => a + b, 0);
    rows.push({
      items: current,
      ratioSum,
      fractions: ratios.map((r) => r / ratioSum),
      startIndex: placed,
    });
    placed += current.length;
    current = [];
    cost = 0;
  };

  for (const photo of photographs) {
    const itemCost = slotCost(photo.orientation, columns);

    // A photograph that needs a whole row cannot share one.
    if (itemCost >= columns && current.length > 0) flush();

    current.push(photo);
    cost += itemCost;

    if (cost >= columns) flush();
  }

  flush();

  return rows;
}

/**
 * A CSS width that keeps a photograph inside a height budget.
 *
 * A portrait sized purely by viewport width grows taller than the screen on a
 * wide monitor — a 2:3 frame at 34vw is 980px tall at 1920px wide — so the
 * visitor sees a face filling the viewport instead of the photograph. Because
 * a photograph's height is its width divided by its aspect ratio, capping the
 * height means capping the width at `budget x ratio`.
 *
 * The result is used as `maxWidth`, so the natural ratio is never broken and
 * nothing is cropped: the frame simply stops growing.
 *
 * @param aspectRatio width / height of the photograph
 * @param heightBudget share of the viewport height the frame may occupy, 0–1
 * @param absoluteMax a hard pixel ceiling for very tall or large screens
 */
export function cappedWidth(
  aspectRatio: number,
  heightBudget: number,
  absoluteMax: number,
): string {
  const svh = (heightBudget * 100).toFixed(1);
  return `min(${absoluteMax}px, calc(${svh}svh * ${aspectRatio.toFixed(4)}))`;
}

/**
 * A `sizes` value that matches what the layout will actually render, so the
 * browser downloads one correctly sized variant rather than over-fetching.
 *
 * `fraction` is the photograph's share of the row; the subtracted constants
 * approximate the page gutters and the inter-photograph gaps at each
 * breakpoint, which the clamp()-based tokens keep small and predictable.
 */
export function sizesFor(fraction: number): string {
  const pct = (multiplier: number) => `${(fraction * multiplier * 100).toFixed(1)}vw`;
  return [
    `(max-width: 479px) calc(${pct(1)} - 2rem)`,
    `(max-width: 767px) calc(${pct(1)} - 2.5rem)`,
    `(max-width: 1023px) calc(${pct(1)} - 4rem)`,
    `(max-width: 1679px) calc(${pct(1)} - 7rem)`,
    `calc(${Math.min(fraction * 1680, 1680).toFixed(0)}px - 7rem)`,
  ].join(', ');
}
