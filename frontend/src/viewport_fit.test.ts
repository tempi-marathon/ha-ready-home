import { describe, expect, it } from "vitest";
import {
  DIALOG_MAX,
  DIALOG_WIDTH,
  HEADER_HEIGHT,
  HEADER_PAD_END,
  HEADER_PAD_START,
  HEADER_PAD_TOP,
  PAGE_CSS,
  PANEL_MAX,
  PANEL_SHEET_MAX,
  POPUP_MAX,
  SHEET_MAX,
  VIEWPORT_CSS,
  fitShadowRoot,
  trackVisualViewport,
} from "./viewport_fit";

interface Screen {
  /** Layout height (100dvh) and width (100vw) in px. */
  h: number;
  w: number;
  /** Visual viewport height, as --rh-vvh. */
  vvh?: number;
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

/** Evaluate the min()/calc() expressions of viewport_fit for a screen with simulated insets. */
function px(expr: string, c: Screen): number {
  const js = expr
    .replace(/env\(safe-area-inset-(top|bottom|left|right), 0px\)/g, (_, side: string) => String(c[side as "top"] ?? 0))
    .replace(/var\(--rh-vvh, 100dvh\)/g, String(c.vvh ?? c.h))
    .replace(/var\(--hpu-space-4, 16px\)/g, "16")
    .replace(/var\(--_w, 560px\)/g, "560")
    .replace(/100dvh/g, String(c.h))
    .replace(/100vw/g, String(c.w))
    .replace(/(\d+(?:\.\d+)?)rem/g, (_, n: string) => String(Number(n) * 16))
    .replace(/(\d+(?:\.\d+)?)px/g, "$1")
    .replace(/min\(/g, "Math.min(")
    .replace(/max\(/g, "Math.max(")
    .replace(/calc\(/g, "(");
  return Function(`"use strict"; return (${js});`)() as number;
}

// iPhone with a notch/Dynamic Island: 59 px status bar area, 34 px home indicator.
const PORTRAIT: Screen = { h: 844, w: 390, top: 59, bottom: 34 };
const LANDSCAPE: Screen = { h: 390, w: 844, top: 0, bottom: 21, left: 59, right: 59 };
const NO_INSETS: Screen = { h: 844, w: 390 };


describe("viewport fit", () => {
  it("limits dialogs and the filter panel to the visible height", () => {
    expect(VIEWPORT_CSS).toContain("100dvh");
    expect(VIEWPORT_CSS).toContain("--rh-vvh");
    expect(VIEWPORT_CSS).not.toMatch(/\b100vh\b/);
  });

  it("follows the visual viewport", () => {
    const listeners: Array<() => void> = [];
    const vv = {
      height: 500.4,
      addEventListener: (_: string, fn: () => void) => listeners.push(fn),
      removeEventListener: () => undefined,
    } as unknown as VisualViewport;
    const stop = trackVisualViewport(document, vv);
    expect(document.documentElement.style.getPropertyValue("--rh-vvh")).toBe("500px");
    (vv as { height: number }).height = 300;
    listeners.forEach((fn) => fn());
    expect(document.documentElement.style.getPropertyValue("--rh-vvh")).toBe("300px");
    stop();
    expect(document.documentElement.style.getPropertyValue("--rh-vvh")).toBe("");
  });

  it("does nothing without constructable stylesheets", () => {
    expect(() => fitShadowRoot(null)).not.toThrow();
  });

  it("adds the sheet to a shadow root once", () => {
    const root = document.createElement("div").attachShadow({ mode: "open" });
    fitShadowRoot(root);
    fitShadowRoot(root);
    if ("adoptedStyleSheets" in root) expect(root.adoptedStyleSheets.length).toBeLessThanOrEqual(1);
  });

  describe("safe areas (iPhone Companion app)", () => {
    it("keeps a bottom sheet below the status bar, even when the content is tall", () => {
      const max = px(SHEET_MAX, PORTRAIT);
      // The sheet is bottom-aligned, so its top edge is at (screen height - its height).
      expect(PORTRAIT.h - max).toBeGreaterThanOrEqual(PORTRAIT.top!);
      expect(max).toBe(844 - 59 - 16);
    });

    it("keeps it below the status bar while the keyboard shrinks the visible height too", () => {
      expect(px(SHEET_MAX, { ...PORTRAIT, vvh: 500 })).toBe(500 - 59 - 16);
    });

    it("keeps a centred dialog inside the top and bottom insets and the side insets in landscape", () => {
      expect(px(DIALOG_MAX, LANDSCAPE)).toBe(390 - 32 - 21);
      expect(px(DIALOG_WIDTH, LANDSCAPE)).toBe(560);
      expect(px(DIALOG_WIDTH, { ...LANDSCAPE, w: 600 })).toBe(600 - 32 - 118);
      expect(px(DIALOG_MAX, PORTRAIT)).toBe(844 - 32 - 59 - 34);
    });

    it("keeps the filter panel and the select popup clear of the insets", () => {
      expect(PORTRAIT.h - px(PANEL_SHEET_MAX, PORTRAIT)).toBeGreaterThanOrEqual(PORTRAIT.top! + PORTRAIT.bottom!);
      expect(px(PANEL_MAX, LANDSCAPE)).toBeLessThanOrEqual(390 - 21 - 16);
      expect(px(POPUP_MAX, PORTRAIT)).toBe(844 - 59 - 34);
    });

    it("looks exactly as before on a device without insets", () => {
      expect(px(SHEET_MAX, NO_INSETS)).toBe(844 - 16);
      expect(px(DIALOG_MAX, NO_INSETS)).toBe(844 - 32);
      expect(px(POPUP_MAX, NO_INSETS)).toBe(844);
    });

    it("pads the full-screen dialog (item, wizard) by every inset and uses the insets for sheets", () => {
      const fullscreen = VIEWPORT_CSS.match(/:host\(\[fullscreen-mobile\]\) dialog\[open\] \{[^}]*\}/)![0];
      expect(fullscreen).toContain("padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px)");
      expect(fullscreen).toContain("env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px)");
      expect(VIEWPORT_CSS).toContain(`dialog[open] { max-block-size: ${SHEET_MAX};`);
      // The bug: a sheet limited to the bare visible height reaches under the status bar.
      expect(VIEWPORT_CSS).not.toMatch(/dialog\[open\] \{ max-block-size: min\(100dvh, var\(--rh-vvh, 100dvh\)\); \}/);
    });
  });

  it("keeps the page header below the status bar and clear of the side insets", () => {
    // The beta.5 bug: something reached the top of the screen and sat under the clock.
    expect(px(HEADER_PAD_TOP, PORTRAIT)).toBe(59);
    expect(px(HEADER_HEIGHT, PORTRAIT)).toBe(56 + 59);
    expect(px(HEADER_PAD_TOP, NO_INSETS)).toBe(0);
    expect(px(HEADER_HEIGHT, NO_INSETS)).toBe(56);
    expect(px(HEADER_PAD_START, NO_INSETS)).toBe(16);
    expect(px(HEADER_PAD_START, LANDSCAPE)).toBe(59);
    expect(px(HEADER_PAD_END, LANDSCAPE)).toBe(59);
    expect(PAGE_CSS).toContain(HEADER_PAD_TOP);
  });

  it("adds the page rules next to the dialog rules without replacing them", () => {
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" });
    fitShadowRoot(root);
    fitShadowRoot(root, PAGE_CSS);
    fitShadowRoot(root, PAGE_CSS);
    expect(root.adoptedStyleSheets).toHaveLength(2);
  });
});
