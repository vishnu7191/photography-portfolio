/**
 * Tracks the user's reduced-motion preference and reacts to live changes.
 *
 * `useSyncExternalStore` keeps the value correct across concurrent renders
 * and avoids a first-paint flash of the animated state.
 */

import { useCallback, useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia(QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

function getSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(QUERY).matches;
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

/**
 * True on devices that are likely to struggle with expensive effects:
 * few cores, or a coarse pointer with a small viewport.
 */
export function useIsLowPoweredDevice(): boolean {
  const getLowPower = useCallback(() => {
    if (typeof navigator === 'undefined') return false;
    const cores = navigator.hardwareConcurrency ?? 8;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    return cores <= 4 || (coarse && window.innerWidth < 768);
  }, []);

  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener('resize', onChange, { passive: true });
      return () => window.removeEventListener('resize', onChange);
    },
    getLowPower,
    () => false,
  );
}
