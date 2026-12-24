import { afterEach, describe, expect, it, vi } from "vitest";
import type { SettingsDto } from "./api";
import "./panel";
import { TOUCH_QUERY } from "./select_mode";
import type { HomeAssistant } from "./types";

const many = (p: string) => Array.from({ length: 30 }, (_, i) => `${p} ${i}`);
const SETTINGS = {
  number_of_people: 1,
  duration_hours: 72,
  water_liters_per_person_per_day: 3,
  calories_per_person_per_day: 2000,
  locations: many("Place"),
  categories: many("Cat"),
  food_categories: [],
  water_categories: [],
  expiring_days: 30,
  urgent_days: 7,
} as SettingsDto;

type PanelEl = HTMLElement & { hass: HomeAssistant; updateComplete: Promise<boolean> };

const stub = (touch: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: touch && query === TOUCH_QUERY,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));

async function mount(): Promise<PanelEl> {
  const hass = {
    states: {},
    language: "en",
    user: { is_admin: true },
    callService: async () => undefined,
    connection: { sendMessagePromise: async () => SETTINGS as never, subscribeMessage: async () => () => undefined },
    localize: (key: string) => key,
  } as unknown as HomeAssistant;
  // These tests are about the Inventory: open the panel on it, the way a link does.
  history.replaceState(null, "", "#inventory");
  const el = document.createElement("ready-home-panel") as PanelEl;
  el.hass = hass;
  document.body.appendChild(el);
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
  return el;
}

async function openAdd(el: PanelEl) {
  const add = Array.from(el.shadowRoot!.querySelectorAll(".inventory-actions hpu-button")).find(
    (b) => b.textContent?.trim() === "Add item",
  ) as HTMLElement;
  (add.shadowRoot?.querySelector<HTMLElement>("button") ?? add).click();
  await el.updateComplete;
}

const sel = (el: PanelEl, name: string) => el.shadowRoot!.querySelector(`hpu-select[name="${name}"]`)!;
const ITEM_SELECTS = ["location", "category", "priority", "unit", "contents_unit"];

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("every select on a touch screen", () => {
  it("item form: all five selects are native with 30 locations and categories", async () => {
    stub(true);
    const el = await mount();
    await openAdd(el);
    for (const name of ITEM_SELECTS) {
      const s = sel(el, name);
      expect(s, name).not.toBeNull();
      expect(s.hasAttribute("native"), name).toBe(true);
      expect(s.hasAttribute("searchable"), name).toBe(false);
    }
    el.remove();
  });

  it("item form: nothing is focused when the dialog opens on touch", async () => {
    stub(true);
    const el = await mount();
    await openAdd(el);
    expect(el.shadowRoot!.querySelector(".modal-focus")).not.toBeNull();
    el.remove();
  });

  it("filter bar: location and category are native on touch, whatever the length", async () => {
    stub(true);
    const el = await mount();
    await new Promise((r) => setTimeout(r, 0));
    const bar = el.shadowRoot!.querySelector("hpu-filter-bar")!;
    const selects = Array.from(bar.shadowRoot!.querySelectorAll("hpu-select"));
    expect(selects.length).toBe(2);
    for (const s of selects) expect((s as unknown as { native: boolean }).native).toBe(true);
    el.remove();
  });

  it("sort: native on touch", async () => {
    stub(true);
    const el = await mount();
    expect(el.shadowRoot!.querySelector("hpu-select.sort")!.hasAttribute("native")).toBe(true);
    el.remove();
  });
});

describe("every select on desktop", () => {
  it("item form: long location/category lists are searchable, short ones styled without search, no focus anchor", async () => {
    stub(false);
    const el = await mount();
    await openAdd(el);
    for (const name of ["location", "category"]) {
      expect(sel(el, name).hasAttribute("searchable"), name).toBe(true);
      expect(sel(el, name).hasAttribute("native"), name).toBe(false);
    }
    for (const name of ["priority", "unit", "contents_unit"]) {
      expect(sel(el, name).hasAttribute("native"), name).toBe(false);
      expect(sel(el, name).hasAttribute("searchable"), name).toBe(false);
    }
    expect(el.shadowRoot!.querySelector(".modal-focus")).toBeNull();
    el.remove();
  });

  it("sort: the styled select (5 options, no search box), not the browser's plain select", async () => {
    stub(false);
    const el = await mount();
    const sort = el.shadowRoot!.querySelector("hpu-select.sort")!;
    expect(sort.hasAttribute("native")).toBe(false);
    expect(sort.hasAttribute("searchable")).toBe(false);
    el.remove();
  });

  it("filter bar: long lists keep the search box", async () => {
    stub(false);
    const el = await mount();
    await new Promise((r) => setTimeout(r, 0));
    const bar = el.shadowRoot!.querySelector("hpu-filter-bar")!;
    const selects = Array.from(bar.shadowRoot!.querySelectorAll("hpu-select")) as unknown as { native: boolean; searchable: boolean }[];
    for (const s of selects) {
      expect(s.native).toBe(false);
      expect(s.searchable).toBe(true);
    }
    el.remove();
  });
});
