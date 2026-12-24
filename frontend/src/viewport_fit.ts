/**
 * Keep dialogs and the filter panel inside the visible screen.
 *
 * The shared library sizes them with `100vh`, which on a phone is taller than what is visible
 * while the browser bars are out or the keyboard is up. A small stylesheet is added inside the
 * library's dialog and filter panel, and `--rh-vvh` follows the visual viewport.
 */

/** Visible height: the smaller of the layout and the visual viewport (keyboard, browser bars). */
const VISIBLE = "min(100dvh, var(--rh-vvh, 100dvh))";
const GAP = "var(--hpu-space-4, 16px)";
const TOP = "env(safe-area-inset-top, 0px)";
const BOTTOM = "env(safe-area-inset-bottom, 0px)";
const LEFT = "env(safe-area-inset-left, 0px)";
const RIGHT = "env(safe-area-inset-right, 0px)";

/**
 * Heights as CSS expressions (exported so tests can evaluate them with simulated insets).
 *
 * A bottom sheet must stop below the status bar: the library subtracts the top inset, and this
 * file used to replace that rule with the plain visible height, so a tall sheet reached the top
 * of the screen and its title and close button sat under the clock (iPhone Companion app).
 */
export const SHEET_MAX = `calc(${VISIBLE} - ${TOP} - ${GAP})`;
/** Centred dialog (desktop, landscape phone): clear of the insets on every side. */
export const DIALOG_MAX = `calc(${VISIBLE} - 2 * ${GAP} - ${TOP} - ${BOTTOM})`;
export const DIALOG_WIDTH = `min(var(--_w, 560px), calc(100vw - 2 * ${GAP} - ${LEFT} - ${RIGHT}))`;
/** Filter panel and select popup. */
export const PANEL_MAX = `min(32rem, calc(${VISIBLE} - ${GAP} - ${TOP} - ${BOTTOM}))`;
export const PANEL_SHEET_MAX = `min(calc(${VISIBLE} * 0.85), calc(${VISIBLE} - ${TOP} - ${BOTTOM} - ${GAP}))`;
export const POPUP_MAX = `calc(${VISIBLE} - ${TOP} - ${BOTTOM})`;

export const VIEWPORT_CSS = `
  dialog { max-block-size: ${DIALOG_MAX}; inline-size: ${DIALOG_WIDTH}; }
  @media (max-width: 640px) {
    dialog[open] { max-block-size: ${SHEET_MAX}; max-inline-size: 100vw; }
    :host([fullscreen-mobile]) dialog[open] {
      block-size: ${VISIBLE};
      max-block-size: ${VISIBLE};
      padding: ${TOP} ${RIGHT} ${BOTTOM} ${LEFT};
    }
  }
  .panel { max-block-size: ${PANEL_MAX} !important; }
  .panel[data-sheet] { max-block-size: ${PANEL_SHEET_MAX} !important; }
  .popup { max-block-size: ${POPUP_MAX}; }
`;

/**
 * The library's page header sits at the very top. On an iPhone with a notch or a status bar
 * (Companion app) it must start below the inset, and stay clear of the side insets in
 * landscape. Exported so tests can evaluate the expressions with simulated insets.
 */
export const HEADER_MIN = "56px";
export const HEADER_PAD_TOP = TOP;
export const HEADER_PAD_START = `max(var(--hpu-space-4, 16px), ${LEFT})`;
export const HEADER_PAD_END = `max(var(--hpu-space-4, 16px), ${RIGHT})`;
export const HEADER_HEIGHT = `calc(${HEADER_MIN} + ${TOP})`;

export const PAGE_CSS = `
  header {
    box-sizing: border-box;
    min-block-size: ${HEADER_HEIGHT};
    padding-block-start: ${HEADER_PAD_TOP};
    padding-inline-start: ${HEADER_PAD_START};
    padding-inline-end: ${HEADER_PAD_END};
  }
`;

interface Fitting extends HTMLElement {
  updateComplete: Promise<unknown>;
}

const sheets = new Map<string, CSSStyleSheet>();

export function fitShadowRoot(root: ShadowRoot | null, css: string = VIEWPORT_CSS): void {
  if (!root || typeof CSSStyleSheet === "undefined" || !("adoptedStyleSheets" in root)) return;
  try {
    let sheet = sheets.get(css);
    if (!sheet) {
      sheet = new CSSStyleSheet();
      sheets.set(css, sheet);
    }
    if (!sheet.cssRules.length) sheet.replaceSync(css);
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
  for (const [tag, css] of [
    ["hpu-modal", VIEWPORT_CSS],
    ["hpu-filter-bar", VIEWPORT_CSS],
    ["hpu-select", VIEWPORT_CSS],
    ["hpu-page", PAGE_CSS],
  ] as const) {
    const ctor = customElements.get(tag) as
      | (CustomElementConstructor & { addInitializer?: (fn: (el: Fitting) => void) => void; __rhFit?: boolean })
      | undefined;
    if (!ctor?.addInitializer || Object.prototype.hasOwnProperty.call(ctor, "__rhFit")) continue;
    ctor.__rhFit = true;
    ctor.addInitializer((el) => {
      (el as unknown as { addController(c: object): void }).addController({
        hostConnected: () => void el.updateComplete.then(() => fitShadowRoot(el.shadowRoot, css)),
      });
    });
  }
}
