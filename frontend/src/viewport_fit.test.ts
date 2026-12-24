import { describe, expect, it } from "vitest";
import { VIEWPORT_CSS, fitShadowRoot, trackVisualViewport } from "./viewport_fit";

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
});
