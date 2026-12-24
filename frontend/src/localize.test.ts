import { SORTS } from "./view_state";
import { describe, expect, it } from "vitest";
import { PANEL_STRINGS, createPanelLocalize, statusLabel } from "./localize";
import type { HomeAssistant } from "./types";

function hass(language: string): HomeAssistant {
  return {
    states: {},
    language,
    locale: { language },
    callService: async () => undefined,
    connection: {
      sendMessagePromise: async () => ({}) as never,
      subscribeMessage: async () => () => undefined,
    },
    localize: (key: string) => key,
  };
}

const t = (h: HomeAssistant, key: string) => createPanelLocalize(() => h)(key);
const status = (h: HomeAssistant, value: string) =>
  statusLabel(createPanelLocalize(() => h), value);

describe("localize", () => {
  it("picks nl from locale", () => {
    expect(t(hass("nl-NL"), "action.add_item")).toBe("Item toevoegen");
    expect(t(hass("en-US"), "action.add_item")).toBe("Add item");
  });

  it("falls back to english for unknown keys language", () => {
    expect(t(hass("fr"), "action.add_item")).toBe("Add item");
  });

  it("translates dutch actions", () => {
    expect(t(hass("nl"), "action.add_item")).toBe("Item toevoegen");
    expect(status(hass("nl"), "expired")).toBe("Verlopen");
  });

  it("falls back to key when missing", () => {
    expect(t(hass("en"), "missing.key")).toBe("missing.key");
  });

  it("has a Dutch translation, different from English, for every new panel string", () => {
    const keys = [
      "action.more",
      "household.food_title",
      "household.pet_food_title",
      "household.open_food",
      "household.open_pet_food",
      "household.pet",
      "household.food_per_day",
      "household.not_configured",
      "readiness.title",
      "readiness.open",
      "readiness.explain",
      "readiness.example",
      "completeness.explain",
      "completeness.example",
    ];
    for (const key of keys) {
      const en = t(hass("en"), key);
      const nl = t(hass("nl"), key);
      expect(en, key).not.toBe(key);
      expect(nl, key).not.toBe(key);
      expect(nl, key).not.toBe(en);
    }
  });
});

describe("wizard strings", () => {
  const keys = Object.keys(PANEL_STRINGS.en).filter((k) => k.startsWith("wizard."));

  it("have the same wizard keys in both languages", () => {
    expect(Object.keys(PANEL_STRINGS.nl).filter((k) => k.startsWith("wizard.")).sort()).toEqual(
      [...keys].sort(),
    );
  });

  /** Words that are the same in both languages. */
  const SAME = new Set(["wizard.duration_168"]);

  it("exist in English and Dutch for every wizard key", () => {
    expect(keys.length).toBeGreaterThan(50);
    for (const key of keys) {
      const en = t(hass("en"), key);
      const nl = t(hass("nl"), key);
      expect(en, key).not.toBe(key);
      expect(nl, key).not.toBe(key);
      if (!SAME.has(key)) expect(nl, key).not.toBe(en);
    }
  });
});

describe("navigation, dashboard and callout strings", () => {
  const prefixes = ["nav.", "callout.", "dashboard.", "filter.status_urgent", "filter.status_expiring", "inventory.actions"];
  const keys = Object.keys(PANEL_STRINGS.en).filter((k) => prefixes.some((p) => k.startsWith(p)));
  /** The same word in both languages. */
  const SAME = new Set(["nav.dashboard"]);

  it("have the same keys in both languages", () => {
    expect(keys.length).toBeGreaterThanOrEqual(30);
    expect(Object.keys(PANEL_STRINGS.nl).filter((k) => prefixes.some((p) => k.startsWith(p))).sort()).toEqual(
      [...keys].sort(),
    );
  });

  it("exist in English and Dutch, and Dutch differs from English", () => {
    for (const key of keys) {
      const en = t(hass("en"), key);
      const nl = t(hass("nl"), key);
      expect(en, key).not.toBe(key);
      expect(nl, key).not.toBe(key);
      if (!SAME.has(key)) expect(nl, key).not.toBe(en);
    }
  });

  it("use the same placeholders in both languages", () => {
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const key of keys) expect(vars(PANEL_STRINGS.nl[key]!), key).toEqual(vars(PANEL_STRINGS.en[key]!));
  });

  it("has singular and plural forms for the callout counts", () => {
    for (const lang of ["en", "nl"] as const) {
      expect(PANEL_STRINGS[lang]["callout.count_one"]).toContain("{count}");
      expect(PANEL_STRINGS[lang]["callout.count_other"]).toContain("{count}");
    }
    expect(PANEL_STRINGS.nl["callout.count_one"]).toBe("{count} product");
    expect(PANEL_STRINGS.nl["callout.count_other"]).toBe("{count} producten");
  });
});

describe("sort option labels", () => {
  it("has an English and a Dutch label for every sort option, different between languages", () => {
    for (const sort of SORTS) {
      const key = `filter.sort_${sort}`;
      const en = t(hass("en"), key);
      const nl = t(hass("nl"), key);
      expect(en, key).not.toBe(key);
      expect(nl, key).not.toBe(key);
      expect(nl, key).not.toBe(en);
    }
  });
});
