import { afterEach, describe, expect, it, vi } from "vitest";
import "./panel";
import type { InventoryItemDto, Snapshot } from "./api";
import { PHONE_QUERY } from "./household_switcher";
import { panelStyles } from "./panel_styles";
import {
  CABIN,
  HOME,
  createFake,
  mountWith,
  pickHousehold,
  settle,
  showView,
  snapshotFor,
  type PanelEl,
} from "./household_test_utils";
import { panelViewState } from "./view_state";

const item = (id: string, over: Partial<InventoryItemDto> = {}): InventoryItemDto => ({
  id,
  name: `Item ${id}`,
  quantity: 1,
  desired_quantity: 1,
  unit: "piece",
  location: "Pantry",
  category: "Food",
  priority: "important",
  expiry_date: null,
  ...over,
});

function snap(over: Partial<Snapshot> & { items: InventoryItemDto[] }): Snapshot {
  return {
    assessment: {},
    buckets: { expired: [], within_urgent: [], within_expiring: [], low_stock: [] },
    completeness: { overall_percent: null, categories: {} },
    ...over,
  } as Snapshot;
}

const expiredItems = [item("e1", { expiry_date: "2020-01-01" }), item("e2", { expiry_date: "2020-01-02" })];
const lowItem = item("l1", { quantity: 0, desired_quantity: 5 });
const stocked = item("s1", { quantity: 4, desired_quantity: 4 });

/** A household with something in every bucket. */
const BUSY = snap({
  items: [...expiredItems, item("u1"), item("x1"), lowItem, stocked],
  buckets: {
    expired: expiredItems,
    within_urgent: [item("u1")],
    within_expiring: [item("x1")],
    low_stock: [lowItem],
  },
});

const QUIET = snap({ items: [stocked] });
const EMPTY = snap({ items: [] });
const FRESH = snap({
  items: [item("f1", { quantity: 0, desired_quantity: 3 }), item("f2", { quantity: 0, desired_quantity: 1 })],
  buckets: {
    expired: [],
    within_urgent: [],
    within_expiring: [],
    low_stock: [item("f1", { quantity: 0, desired_quantity: 3 }), item("f2", { quantity: 0, desired_quantity: 1 })],
  },
});

const root = (el: HTMLElement) => el.shadowRoot!;
const q = (el: HTMLElement, sel: string) => root(el).querySelector<HTMLElement>(sel);
const qa = (el: HTMLElement, sel: string) => Array.from(root(el).querySelectorAll<HTMLElement>(sel));
const view = (el: HTMLElement) => q(el, "[data-view]")?.getAttribute("data-view") ?? null;
const callouts = (el: HTMLElement) => qa(el, "[data-callout]").map((c) => c.getAttribute("data-callout"));
const text = (e: Element | null) => (e?.textContent ?? "").replace(/\s+/g, " ").trim();

const stubPhone = (matches: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matches && query === PHONE_QUERY,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));

const savedViews = (fake: ReturnType<typeof createFake>) =>
  fake.ofType("frontend/set_user_data").map((m) => (m.value as { view?: string }).view);

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("which view opens", () => {
  it("opens the Dashboard on a first visit, marks it in the URL and writes nothing", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => QUIET });
    const el = await mountWith(fake.hass);
    expect(view(el)).toBe("dashboard");
    expect(location.hash).toBe("#dashboard");
    expect(fake.ofType("frontend/set_user_data")).toEqual([]);
    el.remove();
  });

  it("restores the remembered view when the URL has none, without writing", async () => {
    const fake = createFake({ households: [HOME], userData: { ready_home: { household: "home1", seen: [], view: "inventory" } } });
    const el = await mountWith(fake.hass);
    expect(view(el)).toBe("inventory");
    expect(location.hash).toBe("#inventory");
    expect(fake.ofType("frontend/set_user_data")).toEqual([]);
    el.remove();
  });

  it("lets the URL beat the remembered view", async () => {
    const fake = createFake({ households: [HOME], userData: { ready_home: { household: "home1", seen: [], view: "dashboard" } } });
    showView("inventory");
    const el = await mountWith(fake.hass);
    expect(view(el)).toBe("inventory");
    expect(fake.ofType("frontend/set_user_data")).toEqual([]);
    el.remove();
  });

  it("falls back to the Dashboard for an unreadable or unknown remembered view", async () => {
    for (const stored of ["plans", 5, null, "Inventory", { x: 1 }]) {
      const fake = createFake({ households: [HOME], userData: { ready_home: { household: "home1", view: stored } } });
      const el = await mountWith(fake.hass);
      expect(view(el), String(stored)).toBe("dashboard");
      el.remove();
    }
  });

  it("falls back to the remembered view for an unknown view in the URL, and ignores an unknown status", async () => {
    history.replaceState(null, "", "#plans");
    const fake = createFake({ households: [HOME], userData: { ready_home: { view: "inventory" } } });
    const el = await mountWith(fake.hass);
    expect(view(el)).toBe("inventory");
    el.remove();
    history.replaceState(null, "", "#inventory?status=nonsense");
    const el2 = await mountWith(createFake({ households: [HOME] }).hass);
    expect(view(el2)).toBe("inventory");
    expect(el2.shadowRoot!.querySelector<HTMLElement & { value: { filters: unknown } }>("hpu-filter-bar")!.value.filters).toEqual({});
    el2.remove();
  });

  it("opens the Dashboard when user data is unavailable, and still works on a backend without households", async () => {
    const fake = createFake({ households: [HOME], failGetUserData: true });
    const el = await mountWith(fake.hass);
    expect(view(el)).toBe("dashboard");
    el.remove();
    const old = createFake({ households: [] });
    const el2 = await mountWith(old.hass);
    expect(view(el2)).toBe("dashboard");
    el2.remove();
  });

  it("applies a link's status to the Inventory once, clears other filters and keeps the URL plain", async () => {
    panelViewState.save("home1", { ...panelViewState.load("home1"), search: "rice", filterLocation: "Pantry" });
    history.replaceState(null, "", "#inventory?status=expired");
    const fake = createFake({ households: [HOME], snapshot: () => BUSY });
    const el = await mountWith(fake.hass);
    const bar = q(el, "hpu-filter-bar") as unknown as { value: { search: string; filters: Record<string, unknown> } };
    expect(bar.value).toEqual({ search: "", filters: { status: ["expired"] } });
    expect(location.hash).toBe("#inventory");
    expect(panelViewState.load("home1").filterStatus).toEqual(["expired"]);
    el.remove();
  });
});

describe("navigation", () => {
  it("marks the current page on desktop tabs and moves between pages with history entries", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => QUIET });
    const el = await mountWith(fake.hass);
    const tabs = () => qa(el, ".nav-tab");
    expect(tabs().map((t) => text(t))).toEqual(["Dashboard", "Inventory"]);
    expect(tabs().map((t) => t.getAttribute("aria-current"))).toEqual(["page", null]);
    expect(q(el, "nav.nav-tabs")?.getAttribute("aria-label")).toBe("Ready Home pages");
    const before = history.length;
    tabs()[1]!.click();
    await settle(el);
    expect(view(el)).toBe("inventory");
    expect(location.hash).toBe("#inventory");
    expect(history.length).toBe(before + 1);
    expect(tabs().map((t) => t.getAttribute("aria-current"))).toEqual([null, "page"]);
    // The choice is remembered for this user, next to the household.
    expect(savedViews(fake)).toEqual(["inventory"]);
    expect(fake.userData.ready_home).toEqual({ seen: [], view: "inventory" });
    el.remove();
  });

  it("goes Back and Forward between views", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => QUIET });
    const el = await mountWith(fake.hass);
    qa(el, ".nav-tab")[1]!.click();
    await settle(el);
    history.back();
    await new Promise((r) => setTimeout(r, 30));
    await settle(el);
    expect(view(el)).toBe("dashboard");
    expect(location.hash).toBe("#dashboard");
    history.forward();
    await new Promise((r) => setTimeout(r, 30));
    await settle(el);
    expect(view(el)).toBe("inventory");
    el.remove();
  });

  it("follows a changed hash typed or linked while open, and ignores an unknown one", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => QUIET });
    const el = await mountWith(fake.hass);
    location.hash = "#inventory";
    await new Promise((r) => setTimeout(r, 30));
    await settle(el);
    expect(view(el)).toBe("inventory");
    location.hash = "#plans";
    await new Promise((r) => setTimeout(r, 30));
    await settle(el);
    expect(view(el)).toBe("inventory");
    el.remove();
  });

  it("keeps the hash when Home Assistant's own link to the panel drops it", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => QUIET });
    showView("inventory");
    const el = await mountWith(fake.hass);
    history.pushState(null, "", location.pathname);
    window.dispatchEvent(new CustomEvent("location-changed"));
    expect(location.hash).toBe("#inventory");
    expect(view(el)).toBe("inventory");
    el.remove();
  });

  it("keeps the view when the household changes, and the household choice keeps the view", async () => {
    const fake = createFake({ households: [HOME, CABIN], snapshot: () => QUIET });
    const el = await mountWith(fake.hass);
    qa(el, ".nav-tab")[1]!.click();
    await settle(el);
    pickHousehold(el, "cabin1");
    await settle(el);
    expect(view(el)).toBe("inventory");
    expect(fake.userData.ready_home).toEqual({ household: "cabin1", seen: [], view: "inventory" });
    // Either order: the view changes again and the household stays.
    qa(el, ".nav-tab")[0]!.click();
    await settle(el);
    expect(fake.userData.ready_home).toEqual({ household: "cabin1", seen: [], view: "dashboard" });
    el.remove();
  });

  it("never loses fields it does not know when it saves the view", async () => {
    const fake = createFake({ households: [HOME], userData: { ready_home: { household: "home1", seen: [], later: { a: 1 } } } });
    const el = await mountWith(fake.hass);
    qa(el, ".nav-tab")[1]!.click();
    await settle(el);
    expect(fake.userData.ready_home).toEqual({ household: "home1", seen: [], later: { a: 1 }, view: "inventory" });
    el.remove();
  });

  it("shows the wizard and no navigation for a household that is being set up", async () => {
    const fake = createFake({ households: [{ ...HOME, setup_pending: true }] });
    showView("inventory");
    const el = await mountWith(fake.hass);
    expect(q(el, "ready-home-wizard")).not.toBeNull();
    expect(q(el, "nav")).toBeNull();
    expect(q(el, "[data-view]")).toBeNull();
    expect(location.hash).toBe("#inventory"); // ignored, not rewritten
    el.remove();
  });

  it("opens the view from the link once the household is set up", async () => {
    const fake = createFake({ households: [{ ...HOME, setup_pending: true }], snapshot: () => QUIET });
    showView("inventory");
    const el = await mountWith(fake.hass);
    fake.pushHouseholds([{ ...HOME, setup_pending: false }]);
    await settle(el);
    expect(view(el)).toBe("inventory");
    expect(qa(el, ".nav-tab")).toHaveLength(2);
    el.remove();
  });

  it("works with the same URL scheme for read-only users", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => QUIET });
    (fake.hass as unknown as { user: unknown }).user = { id: "u2", is_admin: false };
    const el = await mountWith(fake.hass);
    expect(qa(el, ".nav-tab")).toHaveLength(2);
    el.remove();
  });

  it("leaves the bell slot empty (the bell arrives later)", async () => {
    const el = await mountWith(createFake({ households: [HOME] }).hass);
    expect(q(el, ".bell-slot")?.childElementCount).toBe(0);
    el.remove();
  });
});

describe("phone navigation", () => {
  const button = (el: HTMLElement) => q(el, ".nav-btn")!;

  it("is one button with the current page, a dropdown and the household picker on its own row", async () => {
    stubPhone(true);
    const fake = createFake({ households: [HOME, CABIN], snapshot: () => QUIET });
    const el = await mountWith(fake.hass);
    expect(q(el, ".nav-tabs")).toBeNull();
    expect(text(button(el))).toBe("Dashboard");
    expect(button(el).getAttribute("aria-label")).toBe("Page: Dashboard");
    expect(button(el).getAttribute("aria-haspopup")).toBe("menu");
    expect(button(el).getAttribute("aria-expanded")).toBe("false");
    // The picker is a slim row below the header, not in the brand slot.
    expect(q(el, '[slot="brand"] .household-switcher')).toBeNull();
    expect(q(el, ".household-switcher")).not.toBeNull();
    el.remove();
  });

  it("opens, marks the current page, picks another and closes", async () => {
    stubPhone(true);
    const fake = createFake({ households: [HOME], snapshot: () => QUIET });
    const el = await mountWith(fake.hass);
    button(el).click();
    await settle(el);
    expect(button(el).getAttribute("aria-expanded")).toBe("true");
    const items = qa(el, ".nav-menu [role=menuitem]");
    expect(items.map((i) => text(i))).toEqual(["Dashboard", "Inventory"]);
    expect(items.map((i) => i.getAttribute("aria-current"))).toEqual(["page", null]);
    expect(root(el).activeElement).toBe(items[0]);
    items[1]!.click();
    await settle(el);
    expect(q(el, ".nav-menu")).toBeNull();
    expect(view(el)).toBe("inventory");
    expect(text(button(el))).toBe("Inventory");
    expect(button(el).getAttribute("aria-label")).toBe("Page: Inventory");
    el.remove();
  });

  it("moves with the arrow keys, closes with Escape and returns focus to the button", async () => {
    stubPhone(true);
    const el = await mountWith(createFake({ households: [HOME], snapshot: () => QUIET }).hass);
    button(el).click();
    await settle(el);
    const items = () => qa(el, ".nav-menu [role=menuitem]");
    items()[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(root(el).activeElement).toBe(items()[1]);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await settle(el);
    expect(q(el, ".nav-menu")).toBeNull();
    expect(root(el).activeElement).toBe(button(el));
    el.remove();
  });

  it("closes on an outside click", async () => {
    stubPhone(true);
    const el = await mountWith(createFake({ households: [HOME], snapshot: () => QUIET }).hass);
    button(el).click();
    await settle(el);
    document.body.click();
    await settle(el);
    expect(q(el, ".nav-menu")).toBeNull();
    el.remove();
  });

  it("names the page in Dutch", async () => {
    stubPhone(true);
    const fake = createFake({ households: [HOME], snapshot: () => QUIET });
    (fake.hass as unknown as { language: string; locale: { language: string } }).language = "nl";
    (fake.hass as unknown as { locale: { language: string } }).locale = { language: "nl" };
    showView("inventory");
    const el = await mountWith(fake.hass);
    expect(text(button(el))).toBe("Voorraad");
    expect(button(el).getAttribute("aria-label")).toBe("Pagina: Voorraad");
    el.remove();
  });
});

describe("header styles", () => {
  const css = panelStyles.cssText.replace(/\s+/g, " ");
  const rule = (selector: string) => {
    const at = css.indexOf(`${selector} {`);
    return at < 0 ? "" : css.slice(at, css.indexOf("}", at));
  };

  it("collapses the phone navigation label below 360px by CSS only, keeping it for assistive technology", () => {
    const block = css.slice(css.indexOf("@media (max-width: 359px)"));
    expect(block).toContain(".nav-btn .nav-label");
    // Visually hidden, not display:none or removed: the text stays in the accessibility tree.
    const hidden = block.slice(block.indexOf(".nav-btn .nav-label"), block.indexOf("}", block.indexOf(".nav-btn .nav-label")));
    expect(hidden).toContain("clip-path: inset(50%)");
    expect(hidden).toContain("overflow: hidden");
    expect(hidden).not.toContain("display: none");
  });

  it("makes every navigation and callout target at least 44px high", () => {
    for (const selector of [".nav-tab", ".nav-btn", ".nav-item", ".callout-link"]) {
      expect(rule(selector), selector).toContain("min-block-size: 44px");
    }
    expect(rule(".nav-btn")).toContain("min-inline-size: 44px");
    expect(css).toContain(".inventory-actions.phone hpu-button { --hpu-size-md-height: 44px;");
  });

  it("does not let the header overflow: the right-hand end never shrinks, the logo does", () => {
    expect(rule(".header-end")).toContain("flex-shrink: 0");
    expect(rule(".brand-logo")).toContain("max-width: 100%");
    expect(rule(".nav-menu")).toContain("max-inline-size: calc(100vw - 16px)");
  });
});

describe("Dashboard", () => {
  it("shows one callout per non-empty bucket, in order, with counts and names, then the stat cards", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => BUSY });
    const el = await mountWith(fake.hass);
    expect(callouts(el)).toEqual(["expired", "urgent", "expiring_soon", "low_stock"]);
    const expired = q(el, '[data-callout="expired"]')!;
    expect(expired.getAttribute("aria-label")).toBe("Expired: 2 items");
    expect(text(expired)).toContain("Item e1, Item e2");
    expect(text(q(el, '[data-callout="urgent"]'))).toContain("within 7 days");
    expect(text(q(el, '[data-callout="expiring_soon"]'))).toContain("within 30 days");
    expect(text(q(el, '[data-callout="low_stock"]'))).toContain("1 item");
    expect(q(el, '[data-callout="expired"] hpu-icon')).not.toBeNull();
    // One tap target per callout; the stat cards follow.
    for (const c of qa(el, "[data-callout]")) expect(c.querySelectorAll("button, a")).toHaveLength(1);
    const order = qa(el, ".callouts, hpu-grid.stats").map((e) => e.className);
    expect(order[0]).toContain("callouts");
    expect(order[1]).toContain("stats");
    expect(qa(el, "hpu-stat-card").length).toBeGreaterThanOrEqual(3);
    // No restock button on the low stock callout, no Inventory actions on the Dashboard.
    expect(q(el, '[data-callout="low_stock"] hpu-button')).toBeNull();
    expect(q(el, ".inventory-actions")).toBeNull();
    el.remove();
  });

  it("says nothing needs attention when stock is fine, and nothing when the buckets are empty but stock is missing", async () => {
    const el = await mountWith(createFake({ households: [HOME], snapshot: () => QUIET }).hass);
    expect(callouts(el)).toEqual([]);
    expect(q(el, '[data-guide="all_clear"]')).not.toBeNull();
    expect(text(q(el, '[data-guide="all_clear"]'))).toContain("Nothing needs attention");
    el.remove();
  });

  it("is friendly after the wizard: no low stock alarm while nothing has stock", async () => {
    const el = await mountWith(createFake({ households: [HOME], snapshot: () => FRESH }).hass);
    expect(callouts(el)).toEqual([]);
    expect(q(el, '[data-guide="all_clear"]')).toBeNull();
    const guide = q(el, '[data-guide="fresh"]')!;
    expect(text(guide)).toContain("Start filling your supplies");
    expect(text(guide)).toContain("Readiness starts at 0%");
    // The cards are still there with their real values.
    expect(q(el, '[data-stat="readiness"]')).not.toBeNull();
    el.remove();
  });

  it("offers Add items and Add from template on an empty inventory, and they open the Inventory with the dialog", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => EMPTY });
    const el = await mountWith(fake.hass);
    expect(q(el, '[data-guide="all_clear"]')).toBeNull();
    const buttons = qa(el, ".guide hpu-button");
    expect(buttons.map((b) => text(b))).toEqual(["Add items", "Add from template"]);
    (buttons[0]!.shadowRoot?.querySelector("button") ?? buttons[0]!).click();
    await settle(el);
    expect(view(el)).toBe("inventory");
    expect(location.hash).toBe("#inventory");
    expect((el as unknown as { _dialogOpen: boolean })._dialogOpen).toBe(true);
    el.remove();

    showView("dashboard");
    const el2 = await mountWith(createFake({ households: [HOME], snapshot: () => EMPTY }).hass);
    const second = qa(el2, ".guide hpu-button")[1]!;
    (second.shadowRoot?.querySelector("button") ?? second).click();
    await settle(el2);
    expect(view(el2)).toBe("inventory");
    expect(root(el2).querySelector("ready-home-wizard")).not.toBeNull();
    el2.remove();
  });

  it("shows a read-only user a neutral sentence instead of actions, and no settings link", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => ({ ...EMPTY, assessment: { needs_people_count: true } }) });
    (fake.hass as unknown as { user: unknown }).user = { id: "u2", is_admin: false };
    const el = await mountWith(fake.hass);
    expect(qa(el, ".guide hpu-button")).toHaveLength(0);
    expect(text(q(el, ".guide"))).toContain("A Home Assistant administrator can add them");
    expect(q(el, ".settings-help-link")).toBeNull();
    expect(text(q(el, ".needs-people"))).toContain("Only a Home Assistant administrator");
    el.remove();
  });

  it("explains a skipped wizard (no people) with a settings link for administrators only", async () => {
    const skipped = { ...EMPTY, assessment: { needs_people_count: true } };
    const el = await mountWith(createFake({ households: [HOME], snapshot: () => skipped }).hass);
    const link = q(el, ".needs-people .settings-help-link") as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe("/config/integrations/integration/ready_home");
    expect(qa(el, "hpu-stat-card").length).toBeGreaterThan(0);
    el.remove();
  });

  it("opens the Inventory filtered to a callout's status, with its count equal to the rows, and Back returns", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => BUSY });
    const el = await mountWith(fake.hass);
    const table = () => q(el, "hpu-data-table") as unknown as { rows: unknown[] };
    for (const [id, rows] of [["expired", 2], ["urgent", 1], ["expiring_soon", 1], ["low_stock", 1]] as const) {
      showView("dashboard");
      window.dispatchEvent(new PopStateEvent("popstate"));
      await settle(el);
      expect(view(el)).toBe("dashboard");
      (q(el, `[data-callout="${id}"] button`) as HTMLElement).click();
      await settle(el);
      expect(view(el), id).toBe("inventory");
      expect(location.hash).toBe("#inventory");
      expect(table().rows, id).toHaveLength(rows);
      const bar = q(el, "hpu-filter-bar") as unknown as { value: { filters: Record<string, unknown> } };
      expect(bar.value.filters).toEqual({ status: [id] });
    }
    el.remove();
  });

  it("goes back to the Dashboard from a callout's Inventory with the Back button", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => BUSY });
    const el = await mountWith(fake.hass);
    (q(el, '[data-callout="expired"] button') as HTMLElement).click();
    await settle(el);
    expect(view(el)).toBe("inventory");
    history.back();
    await new Promise((r) => setTimeout(r, 30));
    await settle(el);
    expect(view(el)).toBe("dashboard");
    el.remove();
  });

  it("does not make the filter sticky: later filter edits are the user's own", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => BUSY });
    const el = await mountWith(fake.hass);
    (q(el, '[data-callout="expired"] button') as HTMLElement).click();
    await settle(el);
    q(el, "hpu-filter-bar")!.dispatchEvent(
      new CustomEvent("hpu-filter-change", { detail: { value: { search: "", filters: {} } }, bubbles: true }),
    );
    await settle(el);
    expect(location.hash).toBe("#inventory");
    expect(panelViewState.load("home1").filterStatus).toEqual([]);
    el.remove();
  });

  it("keeps the household's own Inventory filters for later (the Dashboard has none)", async () => {
    panelViewState.save("home1", { ...panelViewState.load("home1"), search: "rice" });
    const fake = createFake({ households: [HOME], snapshot: () => BUSY });
    const el = await mountWith(fake.hass);
    expect(q(el, "hpu-filter-bar")).toBeNull();
    qa(el, ".nav-tab")[1]!.click();
    await settle(el);
    expect((q(el, "hpu-filter-bar") as unknown as { value: { search: string } }).value.search).toBe("rice");
    el.remove();
  });

  it("shows only the active household's callouts and never stale data after a switch", async () => {
    let home = BUSY;
    const fake = createFake({
      households: [HOME, CABIN],
      snapshot: (id) => (id === "home1" ? home : QUIET),
    });
    const el = await mountWith(fake.hass);
    expect(callouts(el)).toHaveLength(4);
    pickHousehold(el, "cabin1");
    await settle(el);
    expect(callouts(el)).toEqual([]);
    expect(q(el, '[data-guide="all_clear"]')).not.toBeNull();
    // Changes in the other household do not reach this one.
    home = EMPTY;
    fake.pushSnapshot("home1", EMPTY);
    await settle(el);
    expect(q(el, '[data-guide="all_clear"]')).not.toBeNull();
    pickHousehold(el, "home1");
    await settle(el);
    expect(q(el, '[data-guide="empty"]')).not.toBeNull();
    el.remove();
  });

  it("updates from the live subscription without a reload", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => QUIET });
    const el = await mountWith(fake.hass);
    expect(callouts(el)).toEqual([]);
    fake.pushSnapshot("home1", BUSY);
    await settle(el);
    expect(callouts(el)).toEqual(["expired", "urgent", "expiring_soon", "low_stock"]);
    el.remove();
  });

  it("degrades without bucket lists (an older backend)", async () => {
    const old = { items: [stocked], assessment: {}, completeness: {} } as unknown as Snapshot;
    const el = await mountWith(createFake({ households: [HOME], snapshot: () => old }).hass);
    expect(callouts(el)).toEqual([]);
    expect(q(el, '[data-guide="all_clear"]')).toBeNull();
    expect(q(el, '[data-stat="readiness"]')).not.toBeNull();
    el.remove();
  });

  it("uses Dutch counts and labels", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => BUSY });
    (fake.hass as unknown as { language: string }).language = "nl";
    (fake.hass as unknown as { locale: { language: string } }).locale = { language: "nl" };
    const el = await mountWith(fake.hass);
    expect(q(el, '[data-callout="expired"]')!.getAttribute("aria-label")).toBe("Verlopen: 2 producten");
    expect(q(el, '[data-callout="low_stock"]')!.getAttribute("aria-label")).toBe("Lage voorraad: 1 product");
    el.remove();
  });

  it("shows the template notice after adding items from a template", async () => {
    const el = await mountWith(createFake({ households: [HOME], snapshot: () => QUIET }).hass);
    (el as unknown as { _templateNotice: string })._templateNotice = "Added 3";
    await settle(el);
    expect(text(q(el, ".dashboard [role=status]"))).toBe("Added 3");
    el.remove();
  });
});

describe("Inventory actions moved from the header", () => {
  it("keeps Scan, Add from template, Add item and the restock push only in the Inventory", async () => {
    const fake = createFake({ households: [HOME], snapshot: () => QUIET, settings: { todo_entity_id: "todo.restock" } });
    const el = await mountWith(fake.hass);
    expect(q(el, ".inventory-actions")).toBeNull();
    qa(el, ".nav-tab")[1]!.click();
    await settle(el);
    expect(qa(el, ".inventory-actions hpu-button").map((b) => text(b))).toEqual([
      "Scan",
      "Add from template",
      "Push restock list",
      "Add item",
    ]);
    el.remove();
  });

  it("leaves the header with the navigation only", async () => {
    showView("inventory");
    const el = await mountWith(createFake({ households: [HOME], snapshot: () => QUIET }).hass);
    expect(qa(el, '[slot="toolbar"] hpu-button, [slot="toolbar"] hpu-icon-button')).toHaveLength(0);
    expect(qa(el, '[slot="toolbar"] a').map((a) => text(a))).toEqual(["Dashboard", "Inventory"]);
    el.remove();
  });
});

describe("sort control", () => {
  it("shows translated sort names, not the raw values", async () => {
    for (const [lang, expected] of [["en", ["Name", "Expiry date", "Quantity"]], ["nl", ["Naam", "Vervaldatum", "Aantal"]]] as const) {
      const fake = createFake({ households: [HOME], snapshot: () => QUIET });
      (fake.hass as unknown as { language: string }).language = lang;
      (fake.hass as unknown as { locale: { language: string } }).locale = { language: lang };
      showView("inventory");
      const el = await mountWith(fake.hass);
      const sort = q(el, ".sort") as unknown as { options: { label: string }[] };
      expect(sort.options.map((o) => o.label.split(": ")[1])).toEqual(expected);
      el.remove();
    }
  });
});

describe("header keyboard", () => {
  it("moves between tabs with the arrow keys, Home and End", async () => {
    const el = await mountWith(createFake({ households: [HOME], snapshot: () => QUIET }).hass);
    const tabs = qa(el, ".nav-tab");
    tabs[0]!.focus();
    tabs[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    expect(root(el).activeElement).toBe(tabs[1]);
    tabs[1]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    expect(root(el).activeElement).toBe(tabs[0]);
    tabs[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true, composed: true }));
    expect(root(el).activeElement).toBe(tabs[1]);
    tabs[1]!.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true, composed: true }));
    expect(root(el).activeElement).toBe(tabs[0]);
    el.remove();
  });

  it("lets the browser handle a modified click (new tab) and gives tabs real links", async () => {
    const el = await mountWith(createFake({ households: [HOME], snapshot: () => QUIET }).hass);
    const tab = qa(el, ".nav-tab")[1] as HTMLAnchorElement;
    expect(tab.getAttribute("href")).toBe("#inventory");
    const click = new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true, composed: true });
    tab.dispatchEvent(click);
    // Not intercepted: the browser opens the link as it normally would.
    expect(click.defaultPrevented).toBe(false);
    el.remove();
  });
});
