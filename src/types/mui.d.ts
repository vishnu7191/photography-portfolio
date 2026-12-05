/**
 * MUI module augmentation.
 *
 * The design system replaces MUI's default breakpoint set with its own, so the
 * Breakpoint union has to be redeclared or `theme.breakpoints.up('xxl')` will
 * not type-check.
 */

import '@mui/material/styles';

declare module '@mui/material/styles' {
  interface BreakpointOverrides {
    xs: true;
    sm: true;
    md: true;
    lg: true;
    xl: true;
    xxl: true;
  }
}

export {};
