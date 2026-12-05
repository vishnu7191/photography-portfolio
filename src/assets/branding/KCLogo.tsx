/**
 * KC — the interlocking brand mark.
 *
 * Two letters, two colours, one shape. A high-contrast serif K sits slightly
 * above and to the left; a matching C sits slightly below and to the right and
 * passes behind the K's leg, so the pair reads as a single monogram rather than
 * as two letters standing next to each other.
 *
 * The K carries the page's ink — ivory over the cinematic dark hero, black on
 * ivory — and the C is always muted champagne gold. That is the whole brand
 * palette in one mark, and it is why the C never changes colour: it is the
 * constant the ink is read against.
 *
 * Drawn as outlined geometry rather than live text. Cormorant Garamond is the
 * model for the letterforms, but a `<text>` element would render in a fallback
 * serif until the webfont arrived and then visibly change shape — a logo that
 * reflows on first paint is not a logo. These paths are identical everywhere,
 * at every size, from the first frame.
 *
 * Construction, for anyone editing the geometry:
 *   - cap height 72 units, baseline/overshoot inside a 108 x 108 viewBox
 *   - K: 7-unit stem, ~3-unit hairline arm, ~8-unit heavy leg, bracketed serifs
 *   - C: two offset ellipses (outer 35x36, inner 28x33, inner pushed 2.5 right)
 *     which produces the thick-left / thin-top-and-bottom stroke contrast of a
 *     Didone C without any stroke attribute
 *   - the overlap is real: at y=60 the K's leg spans x 28.9-40.1 and the C's
 *     left stroke spans x 33.5-43.0
 *
 * The flat `KCMonogram` is still the favicon and touch-icon geometry (it has to
 * survive 16px and a single colour); this is the mark the site itself wears.
 */

import type { CSSProperties } from 'react';

export type KCLogoVariant = 'light' | 'dark';

export interface KCLogoProps {
  /**
   * `dark` — the mark sits on a dark background, so the K is ivory.
   * `light` — the mark sits on ivory, so the K is black.
   * The C is muted gold in both.
   */
  variant?: KCLogoVariant;
  /** Rendered height in px. The mark is square. */
  size?: number;
  /** Supplying a title makes the mark an accessible image. */
  title?: string;
  className?: string;
  style?: CSSProperties;
}

const GOLD = '#B69B78';
const INK: Record<KCLogoVariant, string> = {
  light: '#111111',
  dark: '#F8F6F1',
};

export function KCLogo({ variant = 'light', size = 48, title, className, style }: KCLogoProps) {
  return (
    <svg
      viewBox="0 0 108 108"
      width={size}
      height={size}
      className={className}
      style={{ display: 'block', overflow: 'visible', ...style }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      shapeRendering="geometricPrecision"
    >
      {title ? <title>{title}</title> : null}

      {/* C first, so the K's leg crosses in front of it and the two interlock. */}
      <path d="M90.5 38.4A35 36 0 1 0 90.5 93.6L88.5 91.3A28 33 0 1 1 88.5 40.7Z" fill={GOLD} />

      {/* K */}
      <g fill={INK[variant]}>
        {/* stem */}
        <path d="M10 6h7v72h-7z" />
        {/* bracketed stem serifs */}
        <path d="M4 6h19v3H4zM4 75h19v3H4z" />
        {/* hairline arm */}
        <path d="M17 44 49.5 6h4L17 49z" />
        {/* heavy leg */}
        <path d="M17 36 57.5 78h-11.5L17 47.5z" />
        {/* arm and leg terminal serifs */}
        <path d="M45 6h12v3H45zM44 75h15v3H44z" />
      </g>
    </svg>
  );
}

export default KCLogo;
