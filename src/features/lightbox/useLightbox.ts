/**
 * Full-screen photography viewer, built on PhotoSwipe 5.
 *
 * PhotoSwipe and its stylesheet are imported lazily on first open, so none of
 * it touches the initial page load. The viewer is fed the responsive optimized
 * srcset — never a master photograph, which is not deployed at all.
 *
 * PhotoSwipe renders one <img> per slide, and srcset candidates are not
 * format-negotiated the way <picture> sources are. So the best format the
 * browser actually supports is detected once, and only that srcset is handed
 * over. Everything else falls back to JPEG.
 *
 * Behaviour contract (verified in tests/e2e/lightbox.spec.ts):
 *  - deep black backdrop, whole photograph visible, never cropped
 *  - previous / next, touch swipe, pinch-zoom, click-to-zoom, arrow keys, Escape
 *  - accessible close button and a live image counter
 *  - focus returns to the thumbnail that opened the viewer
 *  - the gallery scroll position is untouched
 */

import { useCallback, useEffect, useRef } from 'react';
import type { Photograph } from '../../types/photography';
import { setScrollLocked } from '../../hooks/useSmoothScroll';
import { duration } from '../../theme/tokens';

type PhotoSwipeInstance = {
  init: () => void;
  destroy: () => void;
  close: () => void;
  next: () => void;
  prev: () => void;
  on: (event: string, cb: () => void) => void;
  element?: HTMLElement | null;
};

type DeliveryFormat = 'avif' | 'webp' | 'jpeg';

const PROBES: Record<Exclude<DeliveryFormat, 'jpeg'>, string> = {
  avif: 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=',
  webp: 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==',
};

let formatPromise: Promise<DeliveryFormat> | null = null;

/** Resolves once per session to the best image format the browser can decode. */
function detectFormat(): Promise<DeliveryFormat> {
  if (formatPromise) return formatPromise;

  const supports = (data: string) =>
    new Promise<boolean>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img.width > 0 && img.height > 0);
      img.onerror = () => resolve(false);
      img.src = data;
    });

  formatPromise = (async () => {
    if (await supports(PROBES.avif)) return 'avif';
    if (await supports(PROBES.webp)) return 'webp';
    return 'jpeg';
  })();

  return formatPromise;
}

export interface UseLightboxResult {
  open: (photos: readonly Photograph[], index: number, trigger?: HTMLElement | null) => void;
  isOpen: () => boolean;
}

export function useLightbox(): UseLightboxResult {
  const instanceRef = useRef<PhotoSwipeInstance | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const openingRef = useRef(false);
  /** Scroll offset the gallery had when the viewer opened. */
  const scrollRef = useRef(0);

  useEffect(
    () => () => {
      instanceRef.current?.destroy();
      instanceRef.current = null;
      setScrollLocked(false);
    },
    [],
  );

  const open = useCallback(
    async (photos: readonly Photograph[], index: number, trigger?: HTMLElement | null) => {
      if (instanceRef.current || openingRef.current || photos.length === 0) return;
      openingRef.current = true;
      triggerRef.current = trigger ?? (document.activeElement as HTMLElement | null);
      scrollRef.current = window.scrollY;

      try {
        const [{ default: PhotoSwipe }, format] = await Promise.all([
          import('photoswipe'),
          detectFormat(),
          import('photoswipe/style.css'),
        ]);

        const dataSource = photos.map((photo) => {
          const largest =
            photo.lightbox[format] ?? photo.lightbox.jpeg ?? photo.lightbox.webp ?? null;

          return {
            src: largest?.src ?? photo.fallbackSrc,
            srcset: photo.srcSet[format],
            // The inline placeholder shows instantly while the full file loads.
            msrc: photo.placeholder,
            width: largest?.width ?? photo.width,
            height: largest?.height ?? photo.height,
            alt: photo.alt,
          };
        });

        const pswp = new PhotoSwipe({
          dataSource,
          index: Math.max(0, Math.min(index, photos.length - 1)),
          bgOpacity: 1,
          mainClass: 'kc-pswp',
          showHideAnimationType: 'fade',
          showAnimationDuration: duration.lightbox,
          hideAnimationDuration: duration.lightbox,
          zoom: true,
          counter: true,
          arrowKeys: true,
          escKey: true,
          loop: photos.length > 2,
          preloaderDelay: 150,
          // Room for the counter and close control at every viewport.
          paddingFn: (viewport) =>
            viewport.x < 768
              ? { top: 56, bottom: 48, left: 10, right: 10 }
              : { top: 72, bottom: 64, left: 32, right: 32 },
          closeTitle: 'Close photograph viewer',
          zoomTitle: 'Zoom photograph',
          arrowPrevTitle: 'Previous photograph',
          arrowNextTitle: 'Next photograph',
          errorMsg: 'This photograph could not be loaded.',
        }) as unknown as PhotoSwipeInstance;

        // PhotoSwipe is on screen but inert for the length of its opening
        // animation: `close()` returns early until the opener reports itself
        // open, and focus only moves into the dialog once the animation ends.
        // So for roughly a third of a second the viewer looks ready, ignores
        // Escape and the close button, and never tells assistive technology a
        // dialog opened.
        //
        // Two corrections: take focus the moment the root element exists, and
        // record what the visitor asked for during the animation so it is
        // honoured as soon as the viewer can act on it. Nothing is silently
        // swallowed, and the opening animation stays unhurried.
        let ready = false;
        let pendingClose = false;
        let pendingSteps = 0;

        /** Guards against a held key replaying as a wild jump. */
        const MAX_PENDING_STEPS = 3;

        const onEarlyKeyDown = (event: KeyboardEvent) => {
          if (ready || event.metaKey || event.ctrlKey || event.altKey) return;
          if (event.key === 'Escape') {
            pendingClose = true;
          } else if (event.key === 'ArrowRight') {
            pendingSteps = Math.min(pendingSteps + 1, MAX_PENDING_STEPS);
          } else if (event.key === 'ArrowLeft') {
            pendingSteps = Math.max(pendingSteps - 1, -MAX_PENDING_STEPS);
          }
        };

        const onEarlyClick = (event: MouseEvent) => {
          if (ready) return;
          const target = event.target;
          if (target instanceof Element && target.closest('.pswp__button--close')) {
            pendingClose = true;
          }
        };

        document.addEventListener('keydown', onEarlyKeyDown, true);
        document.addEventListener('click', onEarlyClick, true);

        const stopCapturing = () => {
          document.removeEventListener('keydown', onEarlyKeyDown, true);
          document.removeEventListener('click', onEarlyClick, true);
        };

        pswp.on('openingAnimationStart', () => {
          pswp.element?.focus({ preventScroll: true });
        });

        pswp.on('openingAnimationEnd', () => {
          ready = true;
          stopCapturing();

          if (pendingClose) {
            pswp.close();
            return;
          }
          for (let i = 0; i < Math.abs(pendingSteps); i += 1) {
            if (pendingSteps > 0) pswp.next();
            else pswp.prev();
          }
          pendingSteps = 0;
        });

        pswp.on('destroy', () => {
          stopCapturing();
          instanceRef.current = null;
          setScrollLocked(false, scrollRef.current);

          // Return focus to the photograph that opened the viewer — but only
          // once PhotoSwipe has finished tearing down. `destroy` fires while
          // its focus trap is still listening, so focusing now would be pulled
          // straight back to the dialog root, which is then removed, dropping
          // focus to <body> and losing the visitor's place in the gallery.
          const trigger = triggerRef.current;
          triggerRef.current = null;

          const restoreFocus = (attempt: number) => {
            if (!trigger || !trigger.isConnected) return;
            trigger.focus({ preventScroll: true });
            // The trap can win the race on a slow frame; try again briefly.
            if (document.activeElement !== trigger && attempt < 4) {
              requestAnimationFrame(() => restoreFocus(attempt + 1));
            }
          };
          requestAnimationFrame(() => restoreFocus(0));
        });

        instanceRef.current = pswp;
        setScrollLocked(true);
        pswp.init();
      } catch (error) {
        console.error('Photograph viewer failed to open', error);
        setScrollLocked(false, scrollRef.current);
      } finally {
        openingRef.current = false;
      }
    },
    [],
  );

  const isOpen = useCallback(() => instanceRef.current !== null, []);

  return { open, isOpen };
}
