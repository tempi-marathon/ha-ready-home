import { describe, expect, it } from "vitest";
import { PANEL_STRINGS, createPanelLocalize } from "./localize";
import { note } from "./household_test_utils";
import {
  badgeText,
  criticalBanners,
  inScope,
  notificationText,
  parsePayload,
  relativeTime,
  resolveActions,
  safeHref,
  sortNotifications,
  unreadCount,
} from "./notifications_state";
import { pluralForm } from "./wizard";
import type { HomeAssistant } from "./types";

const hassFor = (language: string) => ({ language, locale: { language } }) as unknown as HomeAssistant;
const textFor = (n: Parameters<typeof notificationText>[0], language = "en") => {
  const t = createPanelLocalize(() => hassFor(language));
  return notificationText(n, t, language, (c) => pluralForm(c, language));
};

describe("parsePayload", () => {
  it("keeps good notifications and drops malformed ones without throwing", () => {
    const parsed = parsePayload({
      notifications: [note({ id: "a", type: "stock_low" }), null, { id: 3 }, { id: "b" }, "x"],
      unread_count: 1,
      supported_action_kinds: ["open_link", 5],
    });
    expect(parsed?.notifications.map((n) => n.id)).toEqual(["a"]);
    expect(parsed?.supported_action_kinds).toEqual(["open_link"]);
  });

  it("returns null for a payload that is not a list", () => {
    expect(parsePayload(null)).toBeNull();
    expect(parsePayload({})).toBeNull();
    expect(parsePayload({ notifications: "no" })).toBeNull();
  });

  it("treats an unknown severity as info and missing fields as empty", () => {
    const parsed = parsePayload({ notifications: [{ id: "a", type: "future_type", severity: "apocalyptic" }] });
    const n = parsed!.notifications[0]!;
    expect(n.severity).toBe("info");
    expect(n.params).toEqual({});
    expect(n.actions).toEqual([]);
    expect(n.read).toBe(false);
    expect(parsed!.unread_count).toBe(1);
  });
});

describe("scope, sort and count", () => {
  const list = [
    note({ id: "home:low", type: "stock_low", severity: "info", config_entry_id: "home1", updated_at: "2026-12-24T10:00:00Z" }),
    note({ id: "home:exp", type: "stock_expired", severity: "warning", config_entry_id: "home1", updated_at: "2026-12-24T08:00:00Z" }),
    note({ id: "cabin:exp", type: "stock_expired", severity: "warning", config_entry_id: "cabin1", household: "Cabin", updated_at: "2026-12-24T09:00:00Z", read: true }),
    note({ id: "sys:new", type: "whats_new", severity: "info", config_entry_id: null, household: null, updated_at: "2026-12-24T07:00:00Z" }),
    note({ id: "home:gone", type: "stock_low", config_entry_id: "home1", dismissed: true }),
    note({ id: "home:crit", type: "emergency_x", severity: "critical", config_entry_id: "home1", updated_at: "2026-12-24T06:00:00Z" }),
  ];

  it("this household shows its own and the system notifications, never another household's or dismissed ones", () => {
    expect(inScope(list, "household", "home1").map((n) => n.id).sort()).toEqual(["home:crit", "home:exp", "home:low", "sys:new"]);
    expect(inScope(list, "household", "cabin1").map((n) => n.id).sort()).toEqual(["cabin:exp", "sys:new"]);
  });

  it("all households shows every household and the system notifications", () => {
    expect(inScope(list, "all", "home1")).toHaveLength(5);
  });

  it("sorts critical, then warning, then info, newest first within a severity", () => {
    expect(sortNotifications(inScope(list, "all", "home1")).map((n) => n.id)).toEqual([
      "home:crit",
      "cabin:exp", // warning, 09:00
      "home:exp", // warning, 08:00
      "home:low", // info, 10:00
      "sys:new", // info, 07:00
    ]);
  });

  it("counts only unread notifications", () => {
    expect(unreadCount(inScope(list, "household", "home1"))).toBe(4);
    expect(unreadCount(inScope(list, "all", "home1"))).toBe(4);
    expect(unreadCount([])).toBe(0);
  });

  it("selects unread critical notifications of the household for the banner", () => {
    expect(criticalBanners(list, "home1").map((n) => n.id)).toEqual(["home:crit"]);
    expect(criticalBanners(list, "cabin1")).toEqual([]);
    expect(criticalBanners([{ ...list[5]!, read: true }], "home1")).toEqual([]);
  });
});

describe("badgeText", () => {
  it.each([
    [0, ""],
    [-3, ""],
    [1, "1"],
    [9, "9"],
    [99, "99"],
    [100, "99+"],
    [4000, "99+"],
  ])("%i shows %j", (count, shown) => {
    expect(badgeText(count)).toBe(shown);
  });
});

describe("safeHref", () => {
  it("accepts https and site paths only", () => {
    expect(safeHref("https://github.com/tempi-marathon/ha-ready-home/releases")).toContain("https://github.com");
    expect(safeHref("/config/integrations")).toBe("/config/integrations");
  });

  it.each(["javascript:alert(1)", "JaVaScRiPt:alert(1)", "data:text/html,x", "http://example.com", "//evil.example", "/\\evil", "", " ", "https://", null, 5])(
    "refuses %j",
    (value) => {
      expect(safeHref(value)).toBeNull();
    },
  );
});

describe("resolveActions", () => {
  it("keeps the closed set and skips everything else", () => {
    const actions = resolveActions([
      { id: "show", kind: "open_inventory", status: "expired", label_key: "notifications.action.show_items" },
      { id: "x", kind: "open_dialog", dialog: "readiness" },
      { id: "l", kind: "open_link", href: "https://example.com/a" },
      { id: "bad1", kind: "open_link", href: "javascript:alert(1)" },
      { id: "bad2", kind: "open_inventory", status: "nope" },
      { id: "bad3", kind: "open_dialog", dialog: "nope" },
      { id: "future", kind: "call_service" },
    ]);
    expect(actions.map((a) => [a.kind, a.id])).toEqual([
      ["open_inventory", "show"],
      ["open_dialog", "x"],
      ["open_link", "l"],
    ]);
    expect(actions[1]!.labelKey).toBe("notifications.action.show_readiness");
  });
});

describe("notificationText", () => {
  it("renders expired stock with plural forms in English and Dutch", () => {
    expect(textFor(note({ id: "a", type: "stock_expired", params: { count: 1 } }))).toEqual({
      title: "Expired items",
      lines: ["1 item is past its expiry date."],
    });
    expect(textFor(note({ id: "a", type: "stock_expired", params: { count: 3 } }), "nl")).toEqual({
      title: "Verlopen producten",
      lines: ["3 producten zijn over de houdbaarheidsdatum."],
    });
  });

  it("renders expiring stock with and without urgent items", () => {
    expect(textFor(note({ id: "a", type: "stock_expiring", params: { count: 4, urgent_count: 1 } })).lines).toEqual([
      "4 items expire soon, 1 of them very soon.",
    ]);
    expect(textFor(note({ id: "a", type: "stock_expiring", params: { count: 4, urgent_count: 0 } })).lines).toEqual(["4 items expire soon."]);
    expect(textFor(note({ id: "a", type: "stock_expiring", params: { count: 1, urgent_count: 1 } }), "nl").lines).toEqual([
      "1 product verloopt zeer binnenkort.",
    ]);
  });

  it("renders low stock and readiness for both tones", () => {
    expect(textFor(note({ id: "a", type: "stock_low", params: { count: 2 } })).lines).toEqual([
      "2 items are below the quantity you want to have.",
    ]);
    expect(textFor(note({ id: "a", type: "readiness_low", params: { tone: "warn", supply_hours: 40.4, duration_hours: 72 } })).lines).toEqual([
      "Your supplies last about 40 hours. Your target is 72 hours.",
    ]);
    expect(textFor(note({ id: "a", type: "readiness_low", params: { tone: "bad", supply_hours: 0, duration_hours: 72 } }), "nl").lines).toEqual([
      "Water of voedsel is op. Je doel is 72 uur.",
    ]);
  });

  it("uses a generic text when parameters are missing or malformed (never throws)", () => {
    expect(textFor(note({ id: "a", type: "stock_expired", params: {} })).lines).toEqual([]);
    expect(textFor(note({ id: "a", type: "stock_low", params: { count: "many" } })).lines).toEqual([]);
    expect(textFor(note({ id: "a", type: "readiness_low", params: { tone: "warn" } })).lines).toEqual([
      "Open the readiness details to see what is missing.",
    ]);
    expect(textFor(note({ id: "a", type: "readiness_low", params: null as never })).title).toBe("Readiness is below your target");
  });

  it("shows an unknown type with a generic title", () => {
    expect(textFor(note({ id: "a", type: "emergency_flood" }))).toEqual({ title: "Notification", lines: [] });
    expect(textFor(note({ id: "a", type: "emergency_flood" }), "nl").title).toBe("Melding");
  });

  it("takes system texts in the user's language and falls back to English", () => {
    const texts = {
      title: { en: "What's new in Ready Home 0.6", nl: "Wat is er nieuw in Ready Home 0.6" },
      body: { en: ["A new Dashboard."], nl: ["Een nieuw Dashboard."] },
      link: "https://example.com",
    };
    const n = note({ id: "sys:whats_new:0.6", type: "whats_new", texts, config_entry_id: null });
    expect(textFor(n, "nl-NL")).toEqual({ title: "Wat is er nieuw in Ready Home 0.6", lines: ["Een nieuw Dashboard."] });
    expect(textFor(n, "en")).toEqual({ title: "What's new in Ready Home 0.6", lines: ["A new Dashboard."] });
    expect(textFor(n, "fr").title).toBe("What's new in Ready Home 0.6");
  });

  it("falls back to a fixed title when a system notification arrives without texts", () => {
    expect(textFor(note({ id: "s", type: "whats_new", texts: null })).title).toBe("What's new in Ready Home");
  });
});

describe("relativeTime", () => {
  const now = Date.parse("2026-12-24T12:00:00Z");
  it("says how long ago in the user's language", () => {
    expect(relativeTime("2026-12-24T10:00:00Z", now, "en")).toBe("2 hours ago");
    expect(relativeTime("2026-12-24T10:00:00Z", now, "nl")).toBe("2 uur geleden");
    expect(relativeTime("2026-12-22T12:00:00Z", now, "en")).toBe("2 days ago");
  });
  it("is empty for a time it cannot read", () => {
    expect(relativeTime(undefined, now, "en")).toBe("");
    expect(relativeTime("later", now, "en")).toBe("");
  });
});

describe("notification strings", () => {
  const keys = (d: Record<string, string>) => Object.keys(d).filter((k) => k.startsWith("notifications.")).sort();
  it("exist in both languages with the same placeholders", () => {
    expect(keys(PANEL_STRINGS.nl)).toEqual(keys(PANEL_STRINGS.en));
    expect(keys(PANEL_STRINGS.en).length).toBeGreaterThan(30);
    for (const key of keys(PANEL_STRINGS.en)) {
      const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
      expect(vars(PANEL_STRINGS.nl[key]!), key).toBe(vars(PANEL_STRINGS.en[key]!));
      expect(PANEL_STRINGS.nl[key]!.length, key).toBeGreaterThan(0);
    }
  });
  it("covers every label key the backend sends", () => {
    for (const key of ["show_items", "show_readiness", "read_more"]) {
      expect(PANEL_STRINGS.en[`notifications.action.${key}`]).toBeTruthy();
      expect(PANEL_STRINGS.nl[`notifications.action.${key}`]).toBeTruthy();
    }
  });
});
