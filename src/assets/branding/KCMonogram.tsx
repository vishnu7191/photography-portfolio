/**
 * KC monogram — the brand mark.
 *
 * An original high-contrast serif construction: a K whose thin arm and heavy
 * leg spring from a single junction on a bracketed stem, set tight against a
 * matching C with the same cap height and stroke contrast. Letterforms only —
 * no frame, no camera, no wordmark.
 *
 * Drawn as outlined paths (no live text), so it renders identically on every
 * device and stays legible down to 16px for favicon use.
 *
 * Geometry is shared with public/favicon.svg — change both together.
 */

import type { CSSProperties } from 'react';

export type MonogramTone = 'ink' | 'light' | 'gold' | 'inherit';

export interface KCMonogramProps {
  /** Rendered height. Width follows the 104:72 aspect ratio. */
  size?: number | string;
  tone?: MonogramTone;
  /** Supplying a title makes the mark an accessible image; omit it when the mark is decorative beside visible text. */
  title?: string;
  className?: string;
  style?: CSSProperties;
}

const TONE: Record<MonogramTone, string> = {
  ink: '#111111',
  light: '#F8F6F1',
  gold: '#B69B78',
  inherit: 'currentColor',
};

export function KCMonogram({
  size = 26,
  tone = 'inherit',
  title,
  className,
  style,
}: KCMonogramProps) {
  return (
    <svg
      viewBox="0 0 104 72"
      height={size}
      className={className}
      style={{ display: 'block', width: 'auto', ...style }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <g fill={TONE[tone]}>
        {/* K — stem */}
        <path d="M9.6 8.5h6.6v55H9.6z" />
        {/* K — bracketed stem serifs */}
        <path d="M4 8.5h17.8v2H4zM4 61.5h17.8v2H4z" />
        {/* K — hairline arm */}
        <path d="M10.79 40.95 38.89 8.5h4.21L13.21 43.05z" />
        {/* K — heavy leg */}
        <path d="M13.996 33.895 45.2 63.5h-8.4L10.004 38.105z" />
        {/* K — arm and leg terminal serifs */}
        <path d="M34.6 8.5H46v2H34.6zM36 61.5h12.2v2H36z" />
        {/* C — cap height and contrast matched to the K */}
        <g transform="translate(0.2 3.12) scale(0.912)">
          <path d="M89.6 5.9c7.9 0 14.5 2.3 19.1 6.1l-2.5 10.9h-1.7c-1.2-8.6-6.9-14.3-15.2-14.3-10.9 0-18.4 9.9-18.4 27.4s7.5 27.4 18.4 27.4c8.6 0 14.4-5.9 15.6-15.1h1.7l2.3 11.5c-4.7 4-11.4 6.3-19.6 6.3-16.4 0-27.6-11.3-27.6-30.1S73 5.9 89.6 5.9z" />
        </g>
      </g>
    </svg>
  );
}

export default KCMonogram;
