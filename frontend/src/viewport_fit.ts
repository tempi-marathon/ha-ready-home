/**
 * Keep dialogs and the filter panel inside the visible screen.
 *
 * The shared library sizes them with `100vh`, which on a phone is taller than what is visible
 * while the browser bars are out or the keyboard is up. A small stylesheet is added inside the
 * library's dialog and filter panel, and `--rh-vvh` follows the visual viewport.
 */

export const VIEWPORT_CSS = `
  dialog { max-block-size: min(calc(100dvh - 2 * var(--hpu-space-4, 16px)), calc(var(--rh-vvh, 100dvh) - 2 * var(--hpu-space-4, 16px))); }
  @media (max-width: 640px) {
    dialog[open] { max-block-size: min(100dvh, var(--rh-vvh, 100dvh)); }
    :host([fullscreen-mobile]) dialog[open] { block-size: min(100dvh, var(--rh-vvh, 100dvh)); max-block-size: min(100dvh, var(--rh-vvh, 100dvh)); }
  }
  .panel { max-block-size: min(32rem, calc(min(100dvh, var(--rh-vvh, 100dvh)) - 16px)) !important; }
  .panel[data-sheet] { max-block-size: min(85dvh, calc(var(--rh-vvh, 100dvh) * 0.85)) !important; }
  .popup { max-block-size: min(var(--rh-vvh, 100dvh), 100dvh); }
`;

interface Fitting extends HTMLElement {
  updateComplete: Promise<unknown>;
}

let sheet: CSSStyleSheet | null = null;

export function fitShadowRoot(root: ShadowRoot | null): void {
  if (!root || typeof CSSStyleSheet === "undefined" || !("adoptedStyleSheets" in root)) return;
  try {
    sheet ??= new CSSStyleSheet();
    if (!sheet.cssRules.length) sheet.replaceSync(VIEWPORT_CSS);
    if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  } catch {
    /* constructable stylesheets unsupported: the library's own sizing stays */
  }
}

/** Writes the visible height to `--rh-vvh` on the page, and returns a function that stops. */
export function trackVisualViewport(doc: Document = document, vv: VisualViewport | null = window.visualViewport ?? null): () => void {
  const apply = () => {
    if (vv) doc.documentElement.style.setProperty("--rh-vvh", `${Math.round(vv.height)}px`);
  };
  apply();
  vv?.addEventListener("resize", apply);
  return () => {
    vv?.removeEventListener("resize", apply);
    doc.documentElement.style.removeProperty("--rh-vvh");
  };
}

/** Make every library dialog and filter bar fit as soon as it is connected. */
export function installViewportFit(): void {
  for (const tag of ["hpu-modal", "hpu-filter-bar", "hpu-select"]) {
    const ctor = customElements.get(tag) as
      | (CustomElementConstructor & { addInitializer?: (fn: (el: Fitting) => void) => void; __rhFit?: boolean })
      | undefined;
    if (!ctor?.addInitializer || Object.prototype.hasOwnProperty.call(ctor, "__rhFit")) continue;
    ctor.__rhFit = true;
    ctor.addInitializer((el) => {
      (el as unknown as { addController(c: object): void }).addController({
        hostConnected: () => void el.updateComplete.then(() => fitShadowRoot(el.shadowRoot)),
      });
    });
  }
}
