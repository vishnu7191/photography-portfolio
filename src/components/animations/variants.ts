/**
 * Centralised Motion variants.
 *
 * Every animation in the application comes from this file so timing, easing
 * and distance stay consistent. Variants animate transform and opacity only —
 * never layout-affecting properties.
 *
 * Reduced motion is handled globally by Motion's `MotionConfig reducedMotion`
 * in App.tsx, which strips transform animations and keeps opacity.
 */

import type { Transition, Variants } from 'motion/react';
import { durationS, easing } from '../../theme/tokens';

export const transitions = {
  press: { duration: durationS.press, ease: easing.standard },
  hover: { duration: durationS.hover, ease: easing.standard },
  nav: { duration: durationS.nav, ease: easing.standard },
  reveal: { duration: durationS.reveal, ease: easing.entrance },
  page: { duration: durationS.page, ease: easing.entrance },
  lightbox: { duration: durationS.lightbox, ease: easing.standard },
} as const satisfies Record<string, Transition>;

/** Scroll-triggered reveal for photographs and editorial blocks. */
export const revealUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: transitions.reveal },
};

export const revealFade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: transitions.reveal },
};

/** A photograph settling in: a restrained scale, never a zoom. */
export const revealImage: Variants = {
  hidden: { opacity: 0, scale: 1.028 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: durationS.reveal, ease: easing.entrance },
  },
};

/** Staggered children, for editorial lists and nav groups. */
export const staggerContainer = (stagger = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren } },
});

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: transitions.reveal },
};

/** Route transitions. Short enough never to feel like waiting. */
export const pageTransition: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: transitions.page },
  exit: { opacity: 0, y: -6, transition: { duration: durationS.hover, ease: easing.exit } },
};

/** Mobile menu panel. */
export const menuPanel: Variants = {
  closed: { opacity: 0, y: '-2%', transition: { duration: durationS.hover, ease: easing.exit } },
  open: { opacity: 1, y: '0%', transition: { duration: durationS.nav, ease: easing.entrance } },
};

export const menuList: Variants = {
  closed: {},
  open: { transition: { staggerChildren: 0.055, delayChildren: 0.08 } },
};

export const menuItem: Variants = {
  closed: { opacity: 0, y: 14 },
  open: { opacity: 1, y: 0, transition: transitions.nav },
};

/** Shared viewport config so reveals fire at the same point everywhere. */
export const revealViewport = { once: true, amount: 0.15, margin: '0px 0px -8% 0px' } as const;
