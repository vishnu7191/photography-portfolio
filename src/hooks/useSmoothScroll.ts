/**
 * Lenis smooth scrolling.
 *
 * Lenis is the single scroll engine for the site. It is deliberately NOT a
 * scroll hijack: wheel and touch deltas map 1:1 to distance, Lenis only adds
 * interpolation between frames.
 *
 * Touch is left native — Lenis's touch smoothing fights iOS momentum and
 * makes a photography site feel laggy, so `syncTouch` stays off.
 *
 * Disabled entirely under prefers-reduced-motion.
 */

import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

let sharedLenis: Lenis | null = null;

/** Lets other modules (route changes, the lightbox) talk to the scroller. */
export function getLenis(): Lenis | null {
  return sharedLenis;
}

export function useSmoothScroll(): void {
  const reduced = usePrefersReducedMotion();
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (reduced) return;

    // Coarse pointers keep native scrolling: it is smoother and cheaper.
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 1,
      wheelMultiplier: 1,
      autoResize: true,
    });

    sharedLenis = lenis;

    const raf = (time: number) => {
      lenis.raf(time);
      rafRef.current = requestAnimationFrame(raf);
    };
    rafRef.current = requestAnimationFrame(raf);

    return () => {
      if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current);
      lenis.destroy();
      sharedLenis = null;
    };
  }, [reduced]);
}

/**
 * Pauses or resumes the scroller while the lightbox or mobile menu is open.
 *
 * On unlock the caller can pass the scroll offset the page had when it was
 * locked. Both the native scroller and Lenis's internal target are snapped
 * back to it, because an overlay that takes over the document can leave either
 * one a little adrift — and returning the visitor to a different part of the
 * gallery than they left is the one thing a photography viewer must not do.
 */
export function setScrollLocked(locked: boolean, restoreTo?: number): void {
  const lenis = getLenis();

  if (locked) {
    if (lenis) {
      // Lenis keeps its own interpolated position. If anything else moved the
      // document (a programmatic scroll, an anchor jump, a browser restore),
      // stopping now would snap back to Lenis's stale value — so sync it to
      // where the page actually is first.
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
      lenis.stop();
    }
    return;
  }

  if (restoreTo !== undefined) {
    window.scrollTo({ top: restoreTo, left: 0, behavior: 'instant' as ScrollBehavior });
  }

  lenis?.start();

  if (restoreTo !== undefined && lenis) {
    // Re-measure first: the document height may have changed while locked.
    lenis.resize();
    lenis.scrollTo(restoreTo, { immediate: true, force: true });
  }
}
