/**
 * Minimal monochrome Instagram glyph.
 *
 * Lucide v1 no longer ships brand icons, and the design system forbids the
 * Instagram gradient anyway. This is a plain outlined mark drawn on the same
 * 24px grid and 1.4 stroke weight as every other icon on the site, so it
 * inherits `currentColor` — black on ivory, ivory on deep black.
 */

import type { CSSProperties } from 'react';

export interface InstagramIconProps {
  size?: number;
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
}

export function InstagramIcon({
  size = 16,
  strokeWidth = 1.4,
  className,
  style,
}: InstagramIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.4" cy="6.6" r="1.05" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default InstagramIcon;
