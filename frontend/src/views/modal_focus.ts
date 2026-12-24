/**
 * Where a dialog puts the keyboard focus when it opens.
 *
 * The library's modal focuses the first focusable thing in the body, which in the explain
 * dialogs is the "Open the Ready Home integration" link. A silent anchor at the top takes the
 * initial focus instead (the modal honours `[autofocus]`), so the dialog itself is the focus
 * context and Tab goes on to the first real control.
 */
import { html } from "lit";

export const modalFocusAnchor = () =>
  html`<span class="modal-focus" tabindex="-1" autofocus aria-hidden="true"></span>`;
