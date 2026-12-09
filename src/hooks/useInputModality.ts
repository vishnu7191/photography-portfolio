/**
 * Records whether the visitor is currently driving the page with a pointer or
 * with a keyboard, as `data-kc-input` on `<html>`.
 *
 * Why this exists
 * ---------------
 * `:focus-visible` already answers this question correctly for focus the
 * browser moves itself. It does not, and cannot, answer it for focus moved by
 * script — and this site moves focus by script in two places that matter:
 *
 *   - `suppressFocusScroll` calls `preventDefault()` on mousedown (so a click
 *     near the edge of the viewport cannot scroll the gallery under the
 *     pointer) and then focuses the control itself. Cancelling the default
 *     removes the pointer attribution, so Chromium falls back to "this focus
 *     did not come from a pointer" and `:focus-visible` matches.
 *   - the viewer returns focus to the photograph that opened it when it
 *     closes, which is a script focus for the same reason.
 *
 * The visible result was a gold outline drawn around a photograph the moment
 * it was clicked, and again when the viewer was closed — a focus ring shown to
 * someone who had never touched the keyboard.
 *
 * The fix is to remember how the visitor is actually interacting and let the
 * stylesheet suppress the ring for pointer input only. Keyboard focus rings
 * are untouched: Tab, arrow keys and Escape all switch the flag back, so the
 * outline reappears the instant anyone navigates by keyboard, which is what
 * WCAG 2.2 AA requires.
 *
 * Touch counts as pointer. `pointerdown` fires for mouse, pen and touch alike.
 */

import { useEffect } from 'react';

/** Keys that mean someone is navigating rather than typing into a field. */
const NAVIGATION_KEYS = new Set([
  'Tab',
  'Escape',
  'Enter',
  ' ',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

export function useInputModality(): void {
  useEffect(() => {
    const root = document.documentElement;

    // Assume pointer until proven otherwise: the ring is the exception, and
    // starting in "keyboard" would flash one on the first click of a session.
    const set = (mode: 'pointer' | 'keyboard') => {
      if (root.dataset.kcInput !== mode) root.dataset.kcInput = mode;
    };
    set('pointer');

    const onPointerDown = () => set('pointer');
    const onKeyDown = (event: KeyboardEvent) => {
      // A modifier on its own (Alt-Tab away and back, for instance) is not
      // navigation, and neither is typing into the enquiry form.
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (NAVIGATION_KEYS.has(event.key)) set('keyboard');
    };

    // Capture, so a handler that stops propagation cannot hide the modality.
    window.addEventListener('pointerdown', onPointerDown, { capture: true });
    window.addEventListener('keydown', onKeyDown, { capture: true });

    return () => {
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
      window.removeEventListener('keydown', onKeyDown, { capture: true });
    };
  }, []);
}

export default useInputModality;
