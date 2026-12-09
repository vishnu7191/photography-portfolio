/**
 * Centralised MUI theme.
 *
 * Every component in the application inherits from here. MUI defaults that
 * read as "dashboard" (rounded corners, elevation shadows, ripples, uppercase
 * buttons) are explicitly overridden to match the editorial identity.
 */

import { createTheme, type Theme } from '@mui/material/styles';
import {
  border,
  breakpointValues,
  darkSurface,
  duration,
  easingCss,
  fonts,
  fontWeight,
  layout,
  letterSpacing,
  palette,
  typeScale,
  zIndex,
} from './tokens';

declare module '@mui/material/styles' {
  interface Palette {
    editorial: {
      ivory: string;
      deepBlack: string;
      gold: string;
      warmGrey: string;
      darkText: string;
      darkTextSecondary: string;
      darkBorder: string;
    };
  }
  interface PaletteOptions {
    editorial?: Palette['editorial'];
  }
  interface TypographyVariants {
    display: React.CSSProperties;
    label: React.CSSProperties;
    nav: React.CSSProperties;
  }
  interface TypographyVariantsOptions {
    display?: React.CSSProperties;
    label?: React.CSSProperties;
    nav?: React.CSSProperties;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    display: true;
    label: true;
    nav: true;
  }
}

export const theme: Theme = createTheme({
  cssVariables: { cssVarPrefix: 'kc' },
  breakpoints: { values: breakpointValues },
  spacing: 8,
  shape: { borderRadius: 0 },
  zIndex: {
    appBar: zIndex.header,
    modal: zIndex.mobileMenu,
  },
  palette: {
    mode: 'light',
    primary: { main: palette.black, contrastText: palette.ivory },
    secondary: { main: palette.gold, contrastText: palette.black },
    background: { default: palette.ivory, paper: palette.white },
    text: { primary: palette.black, secondary: palette.darkGrey, disabled: palette.grey },
    divider: palette.warmGrey,
    common: { black: palette.black, white: palette.white },
    editorial: {
      ivory: palette.ivory,
      deepBlack: palette.deepBlack,
      gold: palette.gold,
      warmGrey: palette.warmGrey,
      darkText: darkSurface.text,
      darkTextSecondary: darkSurface.textSecondary,
      darkBorder: darkSurface.border,
    },
  },
  typography: {
    fontFamily: fonts.body,
    htmlFontSize: 16,
    display: {
      fontFamily: fonts.heading,
      fontWeight: fontWeight.light,
      fontSize: typeScale.display,
      lineHeight: 1.02,
      letterSpacing: letterSpacing.display,
    },
    h1: {
      fontFamily: fonts.heading,
      fontWeight: fontWeight.light,
      fontSize: typeScale.h1,
      lineHeight: 1.08,
      letterSpacing: letterSpacing.heading,
    },
    h2: {
      fontFamily: fonts.heading,
      fontWeight: fontWeight.light,
      fontSize: typeScale.h2,
      lineHeight: 1.14,
      letterSpacing: letterSpacing.heading,
    },
    h3: {
      fontFamily: fonts.heading,
      fontWeight: fontWeight.regular,
      fontSize: typeScale.h3,
      lineHeight: 1.2,
      letterSpacing: letterSpacing.heading,
    },
    h4: {
      fontFamily: fonts.heading,
      fontWeight: fontWeight.regular,
      fontSize: typeScale.h4,
      lineHeight: 1.3,
    },
    h5: { fontFamily: fonts.heading, fontWeight: fontWeight.regular },
    h6: { fontFamily: fonts.heading, fontWeight: fontWeight.regular },
    subtitle1: {
      fontFamily: fonts.body,
      fontSize: typeScale.bodyLarge,
      fontWeight: fontWeight.light,
      lineHeight: 1.7,
    },
    body1: {
      fontFamily: fonts.body,
      fontSize: typeScale.body,
      fontWeight: fontWeight.regular,
      lineHeight: 1.75,
      letterSpacing: letterSpacing.body,
    },
    body2: {
      fontFamily: fonts.body,
      fontSize: typeScale.body,
      fontWeight: fontWeight.regular,
      lineHeight: 1.65,
    },
    nav: {
      fontFamily: fonts.body,
      fontSize: typeScale.nav,
      fontWeight: fontWeight.medium,
      letterSpacing: letterSpacing.wide,
      textTransform: 'uppercase',
      lineHeight: 1,
    },
    label: {
      fontFamily: fonts.body,
      fontSize: typeScale.label,
      fontWeight: fontWeight.medium,
      letterSpacing: letterSpacing.wider,
      textTransform: 'uppercase',
      lineHeight: 1.4,
    },
    caption: {
      fontFamily: fonts.body,
      fontSize: typeScale.caption,
      fontWeight: fontWeight.regular,
      letterSpacing: letterSpacing.wide,
      lineHeight: 1.5,
    },
    button: {
      fontFamily: fonts.body,
      fontSize: typeScale.nav,
      fontWeight: fontWeight.medium,
      letterSpacing: letterSpacing.wide,
      textTransform: 'uppercase',
    },
  },
  // Editorial design uses hairlines, not elevation. Every level is flat.
  shadows: Array(25).fill('none') as Theme['shadows'],
  transitions: {
    duration: {
      shortest: duration.press,
      shorter: duration.press,
      short: duration.hover,
      standard: duration.nav,
      complex: duration.reveal,
      enteringScreen: duration.nav,
      leavingScreen: duration.hover,
    },
    easing: {
      easeInOut: easingCss.standard,
      easeOut: easingCss.entrance,
      easeIn: easingCss.exit,
      sharp: easingCss.standard,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' },
      },
    },
    MuiButtonBase: {
      // The MUI ripple is the single loudest "material" tell. Disabled globally.
      defaultProps: { disableRipple: true, disableTouchRipple: true },
      styleOverrides: {
        root: {
          // ButtonBase ships `outline: 0` on its root, and Emotion injects that
          // after the global stylesheet, so the site-wide :focus-visible rule
          // loses on source order and these controls end up with no visible
          // focus at all. Restate it here, where it wins.
          '&:focus-visible': {
            outline: `2px solid ${palette.gold}`,
            outlineOffset: 3,
          },
          // Emotion injects this after the global stylesheet, so the pointer
          // guard there would lose on source order for MUI controls. Restate
          // it here for the same reason the rule above exists at all.
          'html[data-kc-input="pointer"] &:focus-visible': {
            outline: 'none',
            outlineOffset: 0,
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 0,
          minHeight: 44,
          padding: '0.85rem 1.75rem',
          transition: `background-color ${duration.hover}ms ${easingCss.standard}, color ${duration.hover}ms ${easingCss.standard}, border-color ${duration.hover}ms ${easingCss.standard}, transform ${duration.press}ms ${easingCss.standard}`,
          '&:active': { transform: 'scale(0.985)' },
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'none',
            '&:active': { transform: 'none' },
          },
        },
        outlined: {
          border: border.hairlineInk,
          color: palette.black,
          '&:hover': {
            backgroundColor: palette.black,
            color: palette.ivory,
            borderColor: palette.black,
          },
        },
        contained: {
          backgroundColor: palette.black,
          color: palette.ivory,
          '&:hover': { backgroundColor: palette.deepBlack },
        },
        text: {
          padding: '0.5rem 0',
          '&:hover': { backgroundColor: 'transparent', color: palette.gold },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          minWidth: 44,
          minHeight: 44,
          color: 'inherit',
          transition: `color ${duration.hover}ms ${easingCss.standard}, opacity ${duration.hover}ms ${easingCss.standard}`,
          '&:hover': { backgroundColor: 'transparent', color: palette.gold },
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        },
      },
    },
    MuiLink: {
      defaultProps: { underline: 'none' },
      styleOverrides: {
        root: {
          color: 'inherit',
          transition: `color ${duration.hover}ms ${easingCss.standard}`,
          '&:hover': { color: palette.gold },
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0, square: true },
      styleOverrides: { root: { backgroundImage: 'none', borderRadius: 0 } },
    },
    MuiDivider: {
      styleOverrides: { root: { borderColor: palette.warmGrey } },
    },
    MuiContainer: {
      defaultProps: { maxWidth: false },
      styleOverrides: {
        root: {
          maxWidth: layout.maxWidth,
          marginInline: 'auto',
          paddingInline: 'var(--kc-gutter)',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          borderRadius: 0,
          backgroundColor: palette.black,
          color: palette.ivory,
          fontSize: typeScale.label,
          letterSpacing: letterSpacing.wide,
          padding: '0.5rem 0.75rem',
        },
      },
    },
    MuiSnackbarContent: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          backgroundColor: palette.black,
          color: palette.ivory,
          fontFamily: fonts.body,
          fontSize: typeScale.label,
          letterSpacing: letterSpacing.wide,
          textTransform: 'uppercase',
          boxShadow: 'none',
        },
      },
    },
  },
});

export default theme;
