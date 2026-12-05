/**
 * Scroll behaviour across route changes.
 *
 * New route  -> top of the page, instantly (an animated scroll on navigation
 *               reads as a bug, not a flourish).
 * Back/forward -> the browser's remembered position is honoured by React
 *               Router's own restoration, so this hook stays out of the way.
 */

import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { getLenis } from './useSmoothScroll';

export function useScrollRestoration(): void {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === 'POP') return;

    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(target as HTMLElement, { offset: -80 });
        else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }

    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash, navigationType]);
}
