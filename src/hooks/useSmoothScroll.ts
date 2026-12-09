/**
 * Lenis smooth scrolling — the single scroll engine for the whole site.
 *
 * It is deliberately NOT a scroll hijack: wheel deltas map 1:1 to distance, so
 * a flick of the wheel moves the page exactly as far as it would natively.
 * Lenis only interpolates between frames.
 *
 * Why lerp rather than duration + easing
 * --------------------------------------
 * Lenis offers two modes, and it picks duration/easing whenever both are
 * given. This used to run `duration: 1.05` with a hard exponential ease-out,
 * `1.001 - 2^(-10t)`, which covers 88% of the distance in the first 30% of the
 * time. Every wheel tick restarted that curve, so continuous scrolling lunged
 * and then crept to a halt — direct at the start, sticky at the end, and never
 * the same twice because each new tick interrupted the last.
 *
 * Lerp is a constant exponential approach to the target instead. The page
 * carries the same weight however long you scroll, the deceleration is
 * identical every time, and it settles cleanly. That evenness is what reads as
 * expensive.
 *
 * Choosing the weight
 * -------------------
 * Lenis damps at `lerp * 60` per second against real frame time, so it behaves
 * the same on a 60Hz panel and a 120Hz one. The number to reason about is the
 * time constant, `1 / (lerp * 60)`, because it sets two things a visitor
 * actually feels:
 *
 *   - how far behind the wheel the page runs while scrolling — `velocity × τ`
 *   - how long it crawls after the wheel stops
 *
 * | lerp | τ     | behind at 1500px/s | last 20px take |
 * | ---- | ----- | ------------------ | -------------- |
 * | 0.08 | 208ms | 312px              | 769ms          |
 * | 0.12 | 139ms | 208px              | 512ms          |
 * | 0.2  | 83ms  | 125px              | 307ms          |
 *
 * 0.08 was tried and rejected: a third of a screen of lag while scrolling and
 * three quarters of a second of creep afterwards reads as the page being
 * stuck, not as weight. **0.2 is the weight**, τ ≈ 83ms — enough to dissolve
 * the notches of a wheel into continuous movement, tight enough that the page
 * tracks the hand and comes to rest when the hand does.
 *
 * Do not lower it to make the site feel "richer". Past roughly 0.15 the lag
 * stops reading as smoothness and starts reading as lag.
 *
 * Touch is left native. Lenis's own touch smoothing fights iOS momentum and
 * makes a photography site feel laggy, so `syncTouch` stays off and coarse
 * pointers get the platform scroller, which is genuinely better there.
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

/**
 * Easing for programmatic jumps — an anchor, or the skip link.
 *
 * Deliberately not the lerp used for the wheel. Lerp approaches its target
 * asymptotically, which is right when your hand is still on the wheel and
 * wrong for a jump of several thousand pixels: the last hundred take as long
 * as the first thousand and the page appears to stall short of the mark. A
 * quintic ease-out leaves quickly, arrives slowly and actually arrives.
 */
const easeOutQuint = (t: number): number => 1 - Math.pow(1 - t, 5);

/** How long a programmatic jump takes, in seconds. */
const JUMP_DURATION = 1.1;

/** Breathing room between the floating header and whatever an anchor lands on. */
const ANCHOR_GAP = 16;

/**
 * Scrolls to an element the way the rest of the site moves.
 *
 * The offset is measured from the header itself rather than written down. The
 * header is `position: fixed`, so its `bottom` is exactly the distance an
 * anchor has to clear, at every breakpoint, with the safe-area inset already
 * in it — and it cannot drift out of step with the design tokens the way a
 * hard-coded number does.
 *
 * Reading `--kc-header-clearance` instead does not work, and the attempt is
 * worth recording: `getComputedStyle().getPropertyValue()` returns a custom
 * property substituted but **not** resolved, so that token comes back as the
 * string `"calc(0px + 7rem)"` and `parseFloat` gives `NaN`. Any such code
 * silently falls through to its own fallback, which is the magic number it was
 * written to avoid.
 */
export function scrollToElement(target: Element): void {
  const header = document.querySelector('header');
  const offset = -((header?.getBoundingClientRect().bottom ?? 0) + ANCHOR_GAP);

  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target as HTMLElement, {
      offset,
      duration: JUMP_DURATION,
      easing: easeOutQuint,
    });
    return;
  }

  // No Lenis: reduced motion, or a coarse pointer. `scroll-margin-top` on the
  // element would be the CSS equivalent; this keeps the offset in one place.
  const top = target.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, left: 0, behavior: 'smooth' });
}

export function useSmoothScroll(): void {
  const reduced = usePrefersReducedMotion();
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (reduced) return;

    // Coarse pointers keep native scrolling: it is smoother and cheaper.
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const lenis = new Lenis({
      // No `duration` and no `easing`: passing either would switch Lenis back
      // to the restart-on-every-tick curve this replaced.
      lerp: 0.2,
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 1,
      // 1:1. The engine smooths the journey; it does not change the distance.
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
