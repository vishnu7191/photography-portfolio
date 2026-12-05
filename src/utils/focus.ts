/**
 * Focus helpers.
 *
 * MUI's ButtonBase moves focus to the control on mouse down. Calling
 * `HTMLElement.focus()` without options lets the browser scroll the element
 * into view, so clicking a photograph near the edge of the viewport nudges the
 * gallery — and with smooth scrolling enabled that nudge is an animated slide.
 *
 * `suppressFocusScroll` takes the focus for ourselves first, with
 * `preventScroll`, so the control is still focusable (keyboard users are
 * unaffected, and the viewer can still return focus here on close) but the
 * page does not move under the pointer.
 */

import type { MouseEvent as ReactMouseEvent } from 'react';

export function suppressFocusScroll(event: ReactMouseEvent<HTMLElement>): void {
  // Only pointer-driven focus is suppressed; keyboard focus never reaches here.
  event.preventDefault();
  event.currentTarget.focus({ preventScroll: true });
}
