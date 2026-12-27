import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tempi-marathon/ha-panel-ui/components/toast/toast.js", async (original) => ({
  ...(await original<object>()),
  showToast: vi.fn(),
}));

import { showToast } from "@tempi-marathon/ha-panel-ui/components/toast/toast.js";
import "./panel";
import type { NotificationDto, Snapshot } from "./api";
import { PHONE_QUERY } from "./household_switcher";
import { panelStyles } from "./panel_styles";
import { CABIN, HOME, createFake, mountWith, note, pickHousehold, settle, showView, snapshotFor, type PanelEl } from "./household_test_utils";

const EXPIRED = note({
  id: "home1:stock_expired",
  type: "stock_expired",
  severity: "warning",
  params: { count: 2, item_ids: ["a", "b"] },
  actions: [{ id: "show", kind: "open_inventory", status: "expired", label_key: "notifications.action.show_items" }],
  updated_at: "2026-12-24T09:00:00+00:00",
});
const EXPIRING = note({
  id: "home1:stock_expiring",
  type: "stock_expiring",
  severity: "info",
  params: { count: 3, urgent_count: 0 },
  actions: [{ id: "show", kind: "open_inventory", status: "expiring_soon", label_key: "notifications.action.show_items" }],
  updated_at: "2026-12-24T07:00:00+00:00",
});
const LOW = note({
  id: "home1:stock_low",
  type: "stock_low",
  severity: "info",
  params: { count: 1 },
  actions: [{ id: "show", kind: "open_inventory", status: "low_stock", label_key: "notifications.action.show_items" }],
  updated_at: "2026-12-24T06:00:00+00:00",
});
const READINESS = note({
  id: "home1:readiness_low",
  type: "readiness_low",
  source: "readiness",
  severity: "info",
  params: { tone: "warn", supply_hours: 30, duration_hours: 72 },
  actions: [{ id: "explain", kind: "open_dialog", dialog: "readiness", label_key: "notifications.action.show_readiness" }],
  updated_at: "2026-12-24T05:00:00+00:00",
});
const WHATS_NEW = note({
  id: "sys:whats_new:0.6",
  type: "whats_new",
  kind: "one_shot",
  source: "system",
  severity: "info",
  config_entry_id: null,
  household: null,
  params: { line: "0.6" },
  texts: {
    title: { en: "What's new in Ready Home 0.6", nl: "Wat is er nieuw in Ready Home 0.6" },
    body: { en: ["There is a new Dashboard."], nl: ["Er is een nieuw Dashboard."] },
    link: "https://github.com/tempi-marathon/ha-ready-home/releases",
  },
  actions: [{ id: "more", kind: "open_link", href: "https://github.com/tempi-marathon/ha-ready-home/releases", label_key: "notifications.action.read_more" }],
  updated_at: "2026-12-24T04:00:00+00:00",
});
const CABIN_EXPIRED = note({
  id: "cabin1:stock_expired",
  type: "stock_expired",
  config_entry_id: "cabin1",
  household: "Cabin",
  params: { count: 5 },
  actions: [{ id: "show", kind: "open_inventory", status: "expired", label_key: "notifications.action.show_items" }],
  updated_at: "2026-12-24T09:30:00+00:00",
});
const CRITICAL = note({
  id: "home1:emergency_test",
  type: "emergency_test",
  source: "emergency",
  severity: "critical",
  kind: "one_shot",
  actions: [{ id: "x", kind: "future_kind" }],
});

const ALL: NotificationDto[] = [EXPIRED, EXPIRING, LOW, READINESS, WHATS_NEW];

const root = (el: HTMLElement) => el.shadowRoot!;
const q = (el: HTMLElement, sel: string) => root(el).querySelector<HTMLElement>(sel);
const qa = (el: HTMLElement, sel: string) => Array.from(root(el).querySelectorAll<HTMLElement>(sel));
const text = (e: Element | null) => (e?.textContent ?? "").replace(/\s+/g, " ").trim();
const bell = (el: HTMLElement) => q(el, "[data-notifications-bell]");
const ids = (el: HTMLElement) => qa(el, ".nc-item").map((n) => n.dataset.notification);
const stubPhone = (matches: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matches && query === PHONE_QUERY,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));

async function open(el: PanelEl) {
  bell(el)!.click();
  await settle(el);
}

const click = async (el: PanelEl, sel: string, nth = 0) => {
  qa(el, sel)[nth]!.click();
  await settle(el);
};

const withData = (id: string): Snapshot => snapshotFor(id);

afterEach(() => {
  vi.mocked(showToast).mockClear();
  document.body.innerHTML = "";
  localStorage.clear();
  vi.unstubAllGlobals();
  history.replaceState(null, "", location.pathname);
});

describe("the bell", () => {
  it("shows the unread count, names it for assistive technology and is on every view", async () => {
    const fake = createFake({ households: [HOME], notifications: ALL, snapshot: withData });
    const el = await mountWith(fake.hass);
    expect(bell(el)).not.toBeNull();
    expect(text(q(el, "[data-bell-count]"))).toBe("5");
    expect(bell(el)!.getAttribute("aria-label")).toBe("Notifications, 5 unread");
    expect(q(el, "[data-bell-count]")!.getAttribute("aria-hidden")).toBe("true");
    showView("inventory");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await settle(el);
    expect(q(el, "[data-view]")!.dataset.view).toBe("inventory");
    expect(bell(el)).not.toBeNull();
    el.remove();
  });

  it("caps the badge at 99+ and has no badge and a plain name when nothing is unread", async () => {
    const many = Array.from({ length: 120 }, (_, i) => note({ id: `home1:n${i}`, type: "stock_low", params: { count: 1 } }));
    const fake = createFake({ households: [HOME], notifications: many, snapshot: withData });
    const el = await mountWith(fake.hass);
    expect(text(q(el, "[data-bell-count]"))).toBe("99+");
    expect(bell(el)!.getAttribute("aria-label")).toBe("Notifications, 120 unread");
    fake.setNotifications([{ ...EXPIRED, read: true }]);
    await settle(el);
    expect(q(el, "[data-bell-count]")).toBeNull();
    expect(bell(el)!.getAttribute("aria-label")).toBe("Notifications");
    el.remove();
  });

  it("counts only this household and the system notifications", async () => {
    const fake = createFake({ households: [HOME, CABIN], notifications: [...ALL, CABIN_EXPIRED], snapshot: withData });
    const el = await mountWith(fake.hass);
    expect(text(q(el, "[data-bell-count]"))).toBe("5");
    pickHousehold(el, "cabin1");
    await settle(el);
    expect(text(q(el, "[data-bell-count]"))).toBe("2");
    el.remove();
  });

  it("stays when the household is still being set up (system notifications)", async () => {
    const fake = createFake({ households: [{ ...HOME, setup_pending: true }], notifications: [WHATS_NEW], snapshot: withData });
    const el = await mountWith(fake.hass);
    expect(text(q(el, "[data-bell-count]"))).toBe("1");
    expect(q(el, "nav")).toBeNull();
    el.remove();
  });

  it("sits after the page tabs on desktop and before the navigation button on a phone", async () => {
    const fake = createFake({ households: [HOME], notifications: ALL, snapshot: withData });
    const desktop = await mountWith(fake.hass);
    const end = q(desktop, ".header-end")!;
    expect(Array.from(end.children).map((c) => (c.tagName === "NAV" ? "nav" : c.matches("[data-notifications-bell]") ? "bell" : "live"))).toEqual(["nav", "bell", "live"]);
    desktop.remove();
    stubPhone(true);
    const phone = await mountWith(createFake({ households: [HOME], notifications: ALL, snapshot: withData }).hass);
    const kids = Array.from(q(phone, ".header-end")!.children);
    expect(kids[0]!.matches("[data-notifications-bell]")).toBe(true);
    expect(kids[kids.length - 1]!.matches(".nav-menu-wrap")).toBe(true);
    phone.remove();
  });

  it("keeps a 44 px touch target and a visible focus ring", () => {
    const css = panelStyles.cssText;
    expect(css).toMatch(/\.bell \{[^}]*min-block-size: 44px;[^}]*min-inline-size: 44px;/);
    expect(css).toContain(".bell:focus-visible");
    expect(css).toMatch(/\.nc-btn \{[^}]*min-block-size: 44px;/);
    expect(css).toMatch(/\.nc-scope-btn \{[^}]*min-block-size: 44px;/);
  });
});

describe("old backend", () => {
  it("shows no bell, no error and no toast, and the Dashboard and navigation work", async () => {
    const fake = createFake({ households: [HOME], snapshot: withData });
    const el = await mountWith(fake.hass);
    expect(bell(el)).toBeNull();
    expect(q(el, "[data-view]")).not.toBeNull();
    expect(q(el, "nav")).not.toBeNull();
    expect(q(el, ".error")).toBeNull();
    expect(showToast).not.toHaveBeenCalled();
    el.remove();
  });

  it("does not ask again until the panel reloads (a visibility change or reconnect does not retry)", async () => {
    const fake = createFake({ households: [HOME], snapshot: withData });
    const el = await mountWith(fake.hass);
    const asked = () => fake.sent.filter((m) => m.type === "ready_home/notifications/subscribe").length;
    expect(asked()).toBe(1);
    fake.reconnect();
    document.dispatchEvent(new Event("visibilitychange"));
    await settle(el);
    expect(asked()).toBe(1);
    el.remove();
  });

  it("stays quiet on a transient failure and shows the bell once a later try works", async () => {
    const fake = createFake({ households: [HOME], notifications: ALL, snapshot: withData });
    const real = fake.hass.connection.subscribeMessage.bind(fake.hass.connection);
    let failures = 1;
    fake.hass.connection.subscribeMessage = (async (cb: (m: unknown) => void, msg: Record<string, unknown>) => {
      if (msg.type === "ready_home/notifications/subscribe" && failures-- > 0) throw new Error("socket closed");
      return real(cb, msg as never);
    }) as never;
    const el = await mountWith(fake.hass);
    expect(bell(el)).toBeNull();
    expect(showToast).not.toHaveBeenCalled();
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    await settle(el);
    expect(bell(el)).not.toBeNull();
    el.remove();
  });
});

describe("the notification centre", () => {
  it("opens from the bell, lists every type sorted by severity then recency, and closes with Escape", async () => {
    const fake = createFake({ households: [HOME], notifications: [...ALL, CRITICAL], snapshot: withData });
    const el = (await mountWith(fake.hass)) as PanelEl;
    await open(el);
    const modal = q(el, ".notification-center")!;
    expect(modal.hasAttribute("open")).toBe(true);
    expect(modal.getAttribute("heading")).toBe("Notifications");
    expect(ids(el)).toEqual([
      "home1:emergency_test", // critical first
      "home1:stock_expired", // warning
      "home1:stock_expiring", // info, newest first
      "home1:stock_low",
      "home1:readiness_low",
      "sys:whats_new:0.6",
    ]);
    const item = (id: string) => q(el, `[data-notification="${id}"]`)!;
    expect(text(item("home1:stock_expired"))).toContain("Warning");
    expect(item("home1:stock_expired").querySelector("hpu-callout")!.getAttribute("heading")).toBe("Expired items");
    expect(text(item("home1:stock_expired"))).toContain("2 items are past their expiry date.");
    expect(text(item("home1:stock_expiring"))).toContain("3 items expire soon.");
    expect(text(item("home1:stock_low"))).toContain("1 item is below the quantity you want to have.");
    expect(text(item("home1:readiness_low"))).toContain("Your supplies last about 30 hours. Your target is 72 hours.");
    expect(item("sys:whats_new:0.6").querySelector("hpu-callout")!.getAttribute("heading")).toBe("What's new in Ready Home 0.6");
    expect(text(item("sys:whats_new:0.6"))).toContain("There is a new Dashboard.");
    // Severity is an icon plus a word, never colour alone.
    for (const n of qa(el, ".nc-item")) {
      const callout = n.querySelector("hpu-callout")!;
      expect(callout.hasAttribute("no-icon")).toBe(false);
      expect(callout.getAttribute("tone")).toBe({ info: "info", warning: "warning", critical: "danger" }[n.getAttribute("data-severity") as "info"]);
      expect(text(n.querySelector(".nc-severity"))).toMatch(/Info|Warning|Critical/);
    }
    // An unknown type and an unknown action kind render safely.
    expect(text(item("home1:emergency_test"))).toContain("Notification");
    expect(item("home1:emergency_test").querySelector('[data-action="future_kind"]')).toBeNull();
    // Escape closes (the library's modal asks, the panel closes) and the bell gets the focus back.
    q(el, ".notification-center")!.dispatchEvent(new CustomEvent("hpu-close", { detail: { reason: "escape" } }));
    await settle(el);
    expect(q(el, ".notification-center")).toBeNull();
    expect(root(el).activeElement).toBe(bell(el));
    el.remove();
  });

  it("gives the dialog the focus, not a field, and has no text input", async () => {
    const el = await mountWith(createFake({ households: [HOME], notifications: ALL, snapshot: withData }).hass);
    await open(el);
    const modal = q(el, ".notification-center")!;
    expect(modal.querySelector("[autofocus]")).not.toBeNull();
    expect(modal.querySelector("input, textarea, select, hpu-input")).toBeNull();
    expect(modal.hasAttribute("fullscreen-mobile")).toBe(true);
    el.remove();
  });

  it("shows the calm empty state", async () => {
    const el = await mountWith(createFake({ households: [HOME], notifications: [], snapshot: withData }).hass);
    await open(el);
    expect(text(q(el, "[data-notifications-empty]"))).toContain("You are all caught up");
    expect(q(el, ".nc-list")).toBeNull();
    expect(q(el, "[data-action=mark_all_read]")!.hasAttribute("disabled")).toBe(true);
    el.remove();
  });

  it("marks one notification read, all of them read, and dismisses one", async () => {
    const fake = createFake({ households: [HOME], notifications: ALL, snapshot: withData });
    const el = await mountWith(fake.hass);
    await open(el);
    await click(el, '[data-notification="home1:stock_low"] [data-action=mark_read]');
    expect(fake.ofType("ready_home/notifications/mark_read").at(-1)).toMatchObject({ ids: ["home1:stock_low"] });
    expect(q(el, '[data-notification="home1:stock_low"]')!.dataset.unread).toBe("false");
    expect(text(q(el, "[data-bell-count]"))).toBe("4");
    await click(el, '[data-notification="home1:stock_expiring"] [data-action=dismiss]');
    expect(fake.ofType("ready_home/notifications/dismiss").at(-1)).toMatchObject({ ids: ["home1:stock_expiring"] });
    expect(ids(el)).not.toContain("home1:stock_expiring");
    await click(el, "[data-action=mark_all_read]");
    expect(fake.ofType("ready_home/notifications/mark_read").at(-1)).toMatchObject({ all: true, config_entry_id: "home1" });
    expect(q(el, "[data-bell-count]")).toBeNull();
    expect(qa(el, '.nc-item[data-unread="true"]')).toHaveLength(0);
    el.remove();
  });

  it("offers the scope toggle only with several households and lists the households in the all scope", async () => {
    const one = await mountWith(createFake({ households: [HOME], notifications: ALL, snapshot: withData }).hass);
    await open(one);
    expect(q(one, ".nc-scope")).toBeNull();
    one.remove();

    const fake = createFake({ households: [HOME, CABIN], notifications: [...ALL, CABIN_EXPIRED], snapshot: withData });
    const el = await mountWith(fake.hass);
    await open(el);
    expect(qa(el, ".nc-scope-btn").map(text)).toEqual(["This household and Ready Home", "All households"]);
    expect(q(el, '[data-scope="household"]')!.getAttribute("aria-pressed")).toBe("true");
    expect(ids(el)).not.toContain("cabin1:stock_expired");
    expect(qa(el, ".nc-household")).toHaveLength(0);
    // System notifications name Ready Home in this scope too.
    expect(text(q(el, '[data-notification="sys:whats_new:0.6"] .nc-origin'))).toBe("Ready Home");
    await click(el, '[data-scope="all"]');
    expect(q(el, '[data-scope="all"]')!.getAttribute("aria-pressed")).toBe("true");
    expect(ids(el)).toContain("cabin1:stock_expired");
    expect(text(q(el, '[data-notification="cabin1:stock_expired"] .nc-household'))).toBe("Cabin");
    // Mark all read in the all scope asks for every household.
    await click(el, "[data-action=mark_all_read]");
    const last = fake.ofType("ready_home/notifications/mark_read").at(-1)!;
    expect(last.all).toBe(true);
    expect(last.config_entry_id).toBeUndefined();
    el.remove();
  });

  it("updates live while open, and a new arrival is announced politely", async () => {
    const fake = createFake({ households: [HOME], notifications: [LOW], snapshot: withData });
    const el = await mountWith(fake.hass);
    expect(text(q(el, "[data-notifications-live]"))).toBe("");
    await open(el);
    expect(ids(el)).toEqual(["home1:stock_low"]);
    fake.setNotifications([LOW, EXPIRED]);
    await settle(el);
    expect(ids(el)).toEqual(["home1:stock_expired", "home1:stock_low"]);
    expect(text(q(el, "[data-notifications-live]"))).toBe("1 new notification");
    expect(q(el, "[data-notifications-live]")!.getAttribute("aria-live")).toBe("polite");
    expect(text(q(el, "[data-bell-count]"))).toBe("2");
    el.remove();
  });

  it("does not announce what was already there when the panel opens", async () => {
    const el = await mountWith(createFake({ households: [HOME], notifications: ALL, snapshot: withData }).hass);
    expect(text(q(el, "[data-notifications-live]"))).toBe("");
    el.remove();
  });

  it("resubscribes on reconnect and does not keep two subscriptions", async () => {
    const fake = createFake({ households: [HOME], notifications: [LOW], snapshot: withData });
    const el = await mountWith(fake.hass);
    expect(fake.notificationSubs().filter((s) => !s.closed)).toHaveLength(1);
    fake.reconnect();
    await settle(el);
    expect(fake.notificationSubs().filter((s) => !s.closed)).toHaveLength(1);
    expect(fake.notificationSubs()).toHaveLength(2);
    fake.setNotifications([LOW, EXPIRED]);
    await settle(el);
    expect(text(q(el, "[data-bell-count]"))).toBe("2");
    el.remove();
    expect(fake.notificationSubs().filter((s) => !s.closed)).toHaveLength(0);
    expect(fake.readyListenerCount()).toBe(0);
  });

  it("shows the texts in Dutch", async () => {
    const fake = createFake({ households: [HOME], notifications: ALL, snapshot: withData });
    (fake.hass as { language: string }).language = "nl";
    (fake.hass as { locale: { language: string } }).locale = { language: "nl" };
    const el = await mountWith(fake.hass);
    expect(bell(el)!.getAttribute("aria-label")).toBe("Meldingen, 5 ongelezen");
    await open(el);
    expect(q(el, ".notification-center")!.getAttribute("heading")).toBe("Meldingen");
    expect(text(q(el, '[data-notification="home1:stock_expired"]'))).toContain("2 producten zijn over de houdbaarheidsdatum.");
    expect(text(q(el, '[data-notification="home1:stock_expired"]'))).toContain("Waarschuwing");
    expect(text(q(el, '[data-notification="sys:whats_new:0.6"]'))).toContain("Er is een nieuw Dashboard.");
    expect(text(q(el, '[data-notification="sys:whats_new:0.6"] [data-action=open_link]'))).toContain("Lees meer");
    el.remove();
  });
});

describe("actions", () => {
  it("opens the Inventory with the status filter, marks the notification read and closes the centre", async () => {
    const fake = createFake({ households: [HOME], notifications: ALL, snapshot: withData });
    const el = await mountWith(fake.hass);
    await open(el);
    await click(el, '[data-notification="home1:stock_expired"] [data-action=open_inventory]');
    expect(q(el, ".notification-center")).toBeNull();
    expect(q(el, "[data-view]")!.dataset.view).toBe("inventory");
    expect((el as unknown as { _filterStatus: string[] })._filterStatus).toEqual(["expired"]);
    expect(fake.ofType("ready_home/notifications/mark_read").at(-1)).toMatchObject({ ids: ["home1:stock_expired"] });
    el.remove();
  });

  it("switches to the notification's household first", async () => {
    const fake = createFake({ households: [HOME, CABIN], notifications: [...ALL, CABIN_EXPIRED], snapshot: withData });
    const el = await mountWith(fake.hass);
    await open(el);
    await click(el, '[data-scope="all"]');
    await click(el, '[data-notification="cabin1:stock_expired"] [data-action=open_inventory]');
    expect(el._activeId).toBe("cabin1");
    expect(q(el, "[data-view]")!.dataset.view).toBe("inventory");
    expect((el as unknown as { _filterStatus: string[] })._filterStatus).toEqual(["expired"]);
    el.remove();
  });

  it("says so when the household of a notification is gone, stays where it is and keeps the centre open", async () => {
    const fake = createFake({ households: [HOME, CABIN], notifications: [...ALL, CABIN_EXPIRED], snapshot: withData });
    const el = await mountWith(fake.hass);
    await open(el);
    await click(el, '[data-scope="all"]');
    // The household disappears; its notification is still in the list for a moment.
    fake.pushHouseholds([HOME]);
    await settle(el);
    const action = q(el, '[data-notification="cabin1:stock_expired"] [data-action=open_inventory]')!;
    action.click();
    await settle(el);
    expect(el._activeId).toBe("home1");
    expect(q(el, ".notification-center")).not.toBeNull();
    expect(showToast).toHaveBeenCalledWith(expect.objectContaining({ message: "This household is no longer available." }));
    el.remove();
  });

  it("opens the readiness explanation for an open_dialog action", async () => {
    const fake = createFake({ households: [HOME], notifications: ALL, snapshot: withData });
    const el = await mountWith(fake.hass);
    await open(el);
    await click(el, '[data-notification="home1:readiness_low"] [data-action=open_dialog]');
    expect(q(el, ".explain-dialog")).not.toBeNull();
    expect(q(el, ".notification-center")).toBeNull();
    el.remove();
  });

  it("renders open_link as a plain link in a new tab with rel noopener, and marks read when followed", async () => {
    const fake = createFake({ households: [HOME], notifications: ALL, snapshot: withData });
    const el = await mountWith(fake.hass);
    await open(el);
    const link = q(el, '[data-notification="sys:whats_new:0.6"] a[data-action=open_link]') as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe("https://github.com/tempi-marathon/ha-ready-home/releases");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(text(link)).toContain("Read more");
    link.addEventListener("click", (e) => e.preventDefault());
    link.click();
    await settle(el);
    expect(fake.ofType("ready_home/notifications/mark_read").at(-1)).toMatchObject({ ids: ["sys:whats_new:0.6"] });
    el.remove();
  });

  it("refuses a javascript: link and an unknown action kind from the backend", async () => {
    const evil = note({
      id: "sys:whats_new:evil",
      type: "whats_new",
      config_entry_id: null,
      household: null,
      actions: [
        { id: "a", kind: "open_link", href: "javascript:alert(1)" },
        { id: "b", kind: "run_script" },
      ],
    });
    const el = await mountWith(createFake({ households: [HOME], notifications: [evil], snapshot: withData }).hass);
    await open(el);
    expect(qa(el, ".nc-action")).toHaveLength(0);
    expect(root(el).innerHTML).not.toContain("javascript:");
    el.remove();
  });
});

describe("critical banner", () => {
  it("shows unread critical notifications above the callouts as an alert and dismisses them", async () => {
    const fake = createFake({ households: [HOME], notifications: [CRITICAL, EXPIRED], snapshot: withData });
    const el = await mountWith(fake.hass);
    showView("dashboard");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await settle(el);
    const banner = q(el, "[data-critical-banner]")!;
    expect(banner).not.toBeNull();
    const section = banner.querySelector("section")!;
    expect(section.getAttribute("role")).toBe("alert");
    expect(text(section)).toContain("Critical");
    // It comes before everything else on the Dashboard.
    expect(q(el, "[data-view]")!.firstElementChild!.matches("[data-critical-banner]") || q(el, "[data-view] > [data-critical-banner]") !== null).toBe(true);
    section.querySelector<HTMLElement>(".critical-dismiss")!.click();
    await settle(el);
    expect(fake.ofType("ready_home/notifications/dismiss").at(-1)).toMatchObject({ ids: ["home1:emergency_test"] });
    expect(q(el, "[data-critical-banner]")).toBeNull();
    el.remove();
  });

  it("shows no banner for warnings, read criticals or another household", async () => {
    const other = { ...CRITICAL, id: "cabin1:c", config_entry_id: "cabin1" };
    const fake = createFake({ households: [HOME, CABIN], notifications: [EXPIRED, { ...CRITICAL, read: true }, other], snapshot: withData });
    const el = await mountWith(fake.hass);
    expect(q(el, "[data-critical-banner]")).toBeNull();
    el.remove();
  });
});

describe("tolerates what the backend might send", () => {
  it("ignores malformed pushes and keeps the last good list", async () => {
    const fake = createFake({ households: [HOME], notifications: [LOW], snapshot: withData });
    const el = await mountWith(fake.hass);
    for (const sub of fake.notificationSubs()) sub.cb({ nope: true });
    for (const sub of fake.notificationSubs()) sub.cb(null);
    await settle(el);
    expect(text(q(el, "[data-bell-count]"))).toBe("1");
    el.remove();
  });

  it("renders a notification with missing params and an unknown severity without crashing", async () => {
    const odd = { id: "home1:stock_low", type: "stock_low", severity: "mauve", config_entry_id: "home1" };
    const fake = createFake({ households: [HOME], notifications: [odd as unknown as NotificationDto], snapshot: withData });
    const el = await mountWith(fake.hass);
    await open(el);
    expect(ids(el)).toEqual(["home1:stock_low"]);
    expect(text(q(el, ".nc-severity"))).toBe("Info");
    el.remove();
  });
});

describe("origin label", () => {
  const LONG = "Het zomerhuis van de familie Van der Heijden-Oosterhuis aan het meer";
  const origins = (el: PanelEl, id: string) => qa(el, `[data-notification="${id}"] .nc-head [data-origin]`).map(text);
  const twoHouseholds = (extra = {}) =>
    createFake({ households: [HOME, CABIN], notifications: [...ALL, { ...CABIN_EXPIRED, household: LONG }], snapshot: withData, ...extra });

  it("shows Ready Home for system notifications in both scopes and the household name only in the all scope", async () => {
    const el = await mountWith(twoHouseholds().hass);
    await open(el);
    expect(origins(el, "sys:whats_new:0.6")).toEqual(["Ready Home"]);
    expect(origins(el, "home1:stock_expired")).toEqual([]);
    await click(el, '[data-scope="all"]');
    expect(origins(el, "sys:whats_new:0.6")).toEqual(["Ready Home"]);
    expect(origins(el, "home1:stock_expired")).toEqual(["Home"]);
    expect(origins(el, "cabin1:stock_expired")).toEqual([LONG]);
    el.remove();
  });

  it("is plain text in the meta line, between the severity and the time, never in the Unread badge", async () => {
    const el = await mountWith(twoHouseholds().hass);
    await open(el);
    const head = q(el, '[data-notification="sys:whats_new:0.6"] .nc-head')!;
    expect(Array.from(head.children).map((c) => c.className.split(" ").find((k) => k !== "")).filter((k) => k !== "nc-icon")).toEqual([
      "nc-severity",
      "nc-origin",
      "nc-time",
      "nc-unread",
    ]);
    expect(q(el, '[data-notification="sys:whats_new:0.6"] .nc-origin')!.matches("button, [role], [data-unread-mark]")).toBe(false);
    expect(text(q(el, '[data-notification="sys:whats_new:0.6"] .nc-unread'))).toBe("Unread");
    el.remove();
  });

  it("is the same in Dutch, with the Dutch toggle text", async () => {
    const fake = twoHouseholds();
    (fake.hass as { language: string }).language = "nl";
    (fake.hass as { locale: { language: string } }).locale = { language: "nl" };
    const el = await mountWith(fake.hass);
    await open(el);
    expect(qa(el, ".nc-scope-btn").map(text)).toEqual(["Dit huishouden en Ready Home", "Alle huishoudens"]);
    expect(origins(el, "sys:whats_new:0.6")).toEqual(["Ready Home"]);
    await click(el, '[data-scope="all"]');
    expect(origins(el, "sys:whats_new:0.6")).toEqual(["Ready Home"]);
    expect(origins(el, "cabin1:stock_expired")).toEqual([LONG]);
    el.remove();
  });

  it("shows Ready Home with a single household too", async () => {
    const el = await mountWith(createFake({ households: [HOME], notifications: ALL, snapshot: withData }).hass);
    await open(el);
    expect(origins(el, "sys:whats_new:0.6")).toEqual(["Ready Home"]);
    el.remove();
  });
});

describe("cards are shared hpu-callout components", () => {
  it("builds every card on hpu-callout with the severity as tone, the buttons in the actions slot and the title as a heading", async () => {
    const fake = createFake({ households: [HOME], notifications: [...ALL, CRITICAL], snapshot: withData });
    const el = await mountWith(fake.hass);
    await open(el);
    const items = qa(el, ".nc-item");
    expect(items.length).toBeGreaterThan(2);
    for (const item of items) {
      const callout = item.querySelector(":scope > hpu-callout")!;
      expect(callout).not.toBeNull();
      // The title is the callout's own heading (level 3 under the dialog's h2), the meta line is in the meta slot.
      expect(callout.getAttribute("heading")).toBeTruthy();
      expect(callout.getAttribute("heading-level")).toBe("3");
      expect(callout.querySelector(':scope > [slot="meta"].nc-head')).not.toBeNull();
      expect(callout.hasAttribute("accent")).toBe(true);
      expect(callout.querySelector("h3")).toBeNull();
      expect(callout.querySelector(':scope > [slot="actions"] [data-action=dismiss]')).not.toBeNull();
    }
    const tones = Object.fromEntries(items.map((i) => [i.getAttribute("data-severity"), i.querySelector("hpu-callout")!.getAttribute("tone")]));
    expect(tones).toMatchObject({ critical: "danger", warning: "warning", info: "info" });
    el.remove();
  });

  it("shows the Unread label as an hpu-badge only on unread cards and keeps it after the time", async () => {
    const fake = createFake({ households: [HOME], notifications: ALL, snapshot: withData });
    const el = await mountWith(fake.hass);
    await open(el);
    const card = '[data-notification="home1:stock_expired"]';
    expect(q(el, `${card} hpu-badge.nc-unread`)).not.toBeNull();
    await click(el, `${card} [data-action=mark_read]`);
    expect(q(el, `${card} .nc-unread`)).toBeNull();
    expect(q(el, `${card}[data-unread="false"] hpu-callout`)).not.toBeNull();
    el.remove();
  });

  it("renders read cards muted and unread cards not, keeping the severity tone", async () => {
    const fake = createFake({ households: [HOME], notifications: ALL, snapshot: withData });
    const el = await mountWith(fake.hass);
    await open(el);
    const card = '[data-notification="home1:stock_expired"]';
    expect(q(el, `${card} hpu-callout`)!.hasAttribute("muted")).toBe(false);
    await click(el, `${card} [data-action=mark_read]`);
    const callout = q(el, `${card} hpu-callout`)!;
    expect(callout.hasAttribute("muted")).toBe(true);
    expect(callout.getAttribute("tone")).toBe("warning");
    el.remove();
  });

  it("does not make the cards that are already listed live regions, but announces one that arrives while open", async () => {
    const fake = createFake({ households: [HOME], notifications: [LOW], snapshot: withData });
    const el = await mountWith(fake.hass);
    await open(el);
    const live = (id: string) => q(el, `[data-notification="${id}"] hpu-callout`)!.getAttribute("live");
    expect(live("home1:stock_low")).toBe("none");
    fake.setNotifications([LOW, EXPIRED]);
    await settle(el);
    // The new warning keeps the callout's own role (alert for a warning), so it is announced once on arrival.
    expect(q(el, '[data-notification="home1:stock_expired"] hpu-callout')!.hasAttribute("live")).toBe(false);
    expect(live("home1:stock_low")).toBe("none");
    el.remove();
  });
});
