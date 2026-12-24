import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "lit";
import { SEARCH_FROM_OPTIONS, TOUCH_QUERY, isTouch, renderSelect, selectMode } from "./select_mode";
import "./panel";

const stub = (touch: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: touch && query === TOUCH_QUERY,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));

afterEach(() => vi.unstubAllGlobals());

describe("selectMode", () => {
  it("is always native on touch, however long the list", () => {
    for (const options of [0, 3, 9, 10, 40, 500]) {
      expect(selectMode({ touch: true, options, searchable: true })).toEqual({ native: true, searchable: false });
    }
  });

  it("on desktop: never native; only long lists get the search box", () => {
    for (const options of [0, 2, 5, SEARCH_FROM_OPTIONS - 1]) {
      expect(selectMode({ touch: false, options })).toEqual({ native: false, searchable: false });
    }
    expect(selectMode({ touch: false, options: SEARCH_FROM_OPTIONS })).toEqual({ native: false, searchable: true });
    expect(selectMode({ touch: false, options: 40 })).toEqual({ native: false, searchable: true });
  });

  it("on desktop a long list stays a styled select without search when search is not wanted", () => {
    expect(selectMode({ touch: false, options: 30, searchable: false })).toEqual({ native: false, searchable: false });
  });

  it("detects touch from the media query", () => {
    stub(true);
    expect(isTouch()).toBe(true);
    stub(false);
    expect(isTouch()).toBe(false);
    expect(TOUCH_QUERY).toContain("pointer: coarse");
    expect(TOUCH_QUERY).toContain("max-width: 720px");
  });
});

describe("renderSelect", () => {
  const options = (n: number) => Array.from({ length: n }, (_, i) => ({ value: `v${i}`, label: `Option ${i}` }));
  const mount = (o: Partial<Parameters<typeof renderSelect>[0]>) => {
    const host = document.createElement("div");
    render(
      renderSelect({ touch: false, label: "Location", options: options(3), value: "", onChange: () => undefined, ...o }),
      host,
    );
    return host.querySelector("hpu-select") as HTMLElement & { options: unknown[]; value: string };
  };

  it("touch + 40 options: native, no search", () => {
    const el = mount({ touch: true, options: options(40), searchable: true });
    expect(el.hasAttribute("native")).toBe(true);
    expect(el.hasAttribute("searchable")).toBe(false);
  });

  it("desktop + 40 options and searchable: styled with search box in the list", () => {
    const el = mount({ options: options(40), searchable: true });
    expect(el.hasAttribute("native")).toBe(false);
    expect(el.hasAttribute("searchable")).toBe(true);
    expect(el.getAttribute("search-mode")).toBe("list");
  });

  it("desktop + 3 options: styled popup, no search box", () => {
    const el = mount({});
    expect(el.hasAttribute("native")).toBe(false);
    expect(el.hasAttribute("searchable")).toBe(false);
  });

  it("keeps the empty choice, value and change callback", () => {
    const seen: string[] = [];
    const el = mount({ placeholder: "All locations", value: "gone", onChange: (v) => seen.push(v) });
    expect(el.getAttribute("placeholder")).toBe("All locations");
    expect(el.value).toBe("gone");
    el.dispatchEvent(new CustomEvent("hpu-change", { detail: { value: "v1" } }));
    expect(seen).toEqual(["v1"]);
  });
});
