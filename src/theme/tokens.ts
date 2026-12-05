/**
 * Centralised design tokens.
 *
 * These are the only places colour, spacing, type scale, easing and duration
 * values are defined. The MUI theme, the global stylesheet and every animation
 * variant derive from this file.
 */

export const palette = {
  /** Primary ink. Used for type, rules and the dominant brand mark. */
  black: '#111111',
  /** Dominant page background. */
  ivory: '#F8F6F1',
  /** Secondary surface, used for lifted editorial panels. */
  white: '#FFFFFF',
  /** Accent. Decorative rules, active states, selected interactions only. */
  gold: '#B69B78',
  /** Secondary text on ivory where contrast allows. */
  grey: '#777777',
  /** Accessible secondary text. 5.74:1 on ivory. */
  darkGrey: '#666666',
  /** Cinematic sections and the full-screen viewer backdrop. */
  deepBlack: '#0C0C0C',
  /** Hairline borders and dividers. */
  warmGrey: '#E5E0D8',
} as const;

/** Derived values used on dark sections, kept here so they stay consistent. */
export const darkSurface = {
  background: palette.deepBlack,
  text: palette.ivory,
  textSecondary: 'rgba(248, 246, 241, 0.62)',
  border: 'rgba(248, 246, 241, 0.14)',
} as const;

export const fonts = {
  heading: "'Cormorant Garamond', 'Times New Roman', Georgia, serif",
  body: "'Manrope', system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
} as const;

/**
 * Fluid type scale. Every value is a clamp() between the mobile and desktop
 * sizes in doc/DESIGN_SYSTEM.md, interpolated across the 360px–1600px range.
 */
export const typeScale = {
  display: 'clamp(2.25rem, 1.05rem + 5.35vw, 6rem)', // 36px -> 96px
  h1: 'clamp(2rem, 1.1rem + 4vw, 4rem)', // 32px -> 64px
  h2: 'clamp(1.75rem, 1.2rem + 2.4vw, 3rem)', // 28px -> 48px
  h3: 'clamp(1.375rem, 1.05rem + 1.45vw, 2.25rem)', // 22px -> 36px
  h4: 'clamp(1.125rem, 0.98rem + 0.65vw, 1.5rem)', // 18px -> 24px
  body: 'clamp(0.875rem, 0.84rem + 0.16vw, 1rem)', // 14px -> 16px
  bodyLarge: 'clamp(1rem, 0.94rem + 0.27vw, 1.1875rem)', // 16px -> 19px
  nav: 'clamp(0.75rem, 0.73rem + 0.09vw, 0.8125rem)', // 12px -> 13px
  label: 'clamp(0.6875rem, 0.67rem + 0.09vw, 0.75rem)', // 11px -> 12px
  caption: 'clamp(0.6875rem, 0.67rem + 0.09vw, 0.75rem)', // 11px -> 12px
} as const;

export const letterSpacing = {
  display: '-0.01em',
  heading: '0.005em',
  body: '0.005em',
  /** Editorial labels and navigation. */
  wide: '0.14em',
  wider: '0.22em',
  widest: '0.34em',
} as const;

export const fontWeight = {
  light: 300,
  regular: 400,
  medium: 500,
  semibold: 600,
} as const;

/** 8px base spacing scale, extended with editorial-scale section rhythm. */
export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  section: 'clamp(4rem, 2.5rem + 6.5vw, 9rem)',
  sectionTight: 'clamp(2.5rem, 1.7rem + 3.5vw, 5rem)',
  gutter: 'clamp(1rem, 0.4rem + 2.6vw, 3.5rem)',
  galleryGap: 'clamp(0.5rem, 0.2rem + 1.3vw, 1.75rem)',
} as const;

export const layout = {
  /** One content width for the whole site: header pill and page containers
   *  share it, so navigation and content always line up. */
  maxWidth: 1280,
  readableWidth: 640,
  headerHeight: { mobile: 60, desktop: 84 },
  headerHeightCondensed: { mobile: 54, desktop: 64 },
} as const;

export const border = {
  hairline: `1px solid ${palette.warmGrey}`,
  hairlineInk: `1px solid ${palette.black}`,
  hairlineGold: `1px solid ${palette.gold}`,
  hairlineDark: `1px solid ${darkSurface.border}`,
} as const;

/**
 * Motion tokens. Durations in milliseconds; the `s` variants are for Motion,
 * which expects seconds.
 */
export const duration = {
  press: 150,
  hover: 250,
  nav: 300,
  reveal: 520,
  page: 380,
  lightbox: 320,
} as const;

export const durationS = {
  press: duration.press / 1000,
  hover: duration.hover / 1000,
  nav: duration.nav / 1000,
  reveal: duration.reveal / 1000,
  page: duration.page / 1000,
  lightbox: duration.lightbox / 1000,
} as const;

/** Cubic-bezier control points shared by CSS and Motion. */
export const easing = {
  /** Default editorial ease. Calm in, calm out. */
  standard: [0.22, 0.61, 0.36, 1] as const,
  /** Entrances: decisive start, soft settle. */
  entrance: [0.16, 1, 0.3, 1] as const,
  /** Exits. */
  exit: [0.4, 0, 1, 1] as const,
} as const;

export const easingCss = {
  standard: `cubic-bezier(${easing.standard.join(', ')})`,
  entrance: `cubic-bezier(${easing.entrance.join(', ')})`,
  exit: `cubic-bezier(${easing.exit.join(', ')})`,
} as const;

export const zIndex = {
  header: 1100,
  mobileMenu: 1200,
  lightbox: 1400,
  skipLink: 1500,
} as const;

/** Custom breakpoints tuned to the device widths this portfolio is tested at. */
export const breakpointValues = {
  xs: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1440,
  xxl: 1600,
} as const;

export type BreakpointKey = keyof typeof breakpointValues;
