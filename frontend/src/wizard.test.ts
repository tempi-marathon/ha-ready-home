import { describe, expect, it } from "vitest";
import type { SettingsDto, WizardPreviewDto } from "./api";
import { PREVIEW } from "./household_test_utils";
import {
  CUSTOM,
  buildAnswers,
  buildSelection,
  compositionError,
  decimal,
  defaultForm,
  durationError,
  durationHours,
  emptyChoice,
  errorCode,
  applyErrorKey,
  customHours,
  guidanceVerified,
  rowDetailLines,
  rowIsOfficial,
  unitKey,
  answersFromSettings,
  petErrors,
  previewText,
  rowState,
  toggleableIds,
} from "./wizard";

describe("composition", () => {
  it("starts with two adults", () => {
    expect(buildAnswers(defaultForm()).counts).toEqual({
      adults: 2,
      children: 0,
      babies_toddlers: 0,
      seniors: 0,
    });
  });

  it("needs at least one person and whole numbers up to 50", () => {
    const f = defaultForm();
    expect(compositionError(f)).toBeNull();
    expect(compositionError({ ...f, counts: { ...f.counts, adults: "0" } })).toBe("wizard.error_people");
    expect(compositionError({ ...f, counts: { ...f.counts, adults: "51" } })).toBe("wizard.error_count");
    expect(compositionError({ ...f, counts: { ...f.counts, adults: "2.5" } })).toBe("wizard.error_count");
    expect(compositionError({ ...f, counts: { ...f.counts, children: "" } })).toBe("wizard.error_count");
    expect(compositionError({ ...f, counts: { ...f.counts, adults: "50" } })).toBeNull();
  });
});

describe("duration", () => {
  it("accepts the presets", () => {
    for (const p of ["72", "168", "336", "720"]) {
      expect(durationHours({ ...defaultForm(), durationChoice: p })).toBe(Number(p));
    }
  });

  it("types the custom duration in days, 1 to 365, and stores hours", () => {
    const form = (v: string) => ({ ...defaultForm(), durationChoice: CUSTOM, customDuration: v });
    const check = (v: string) => durationError(form(v));
    expect(check("0")).toBe("wizard.error_duration");
    expect(check("1")).toBeNull();
    expect(check("365")).toBeNull();
    expect(check("366")).toBe("wizard.error_duration");
    expect(check("")).toBe("wizard.error_duration");
    expect(check("2.5")).toBe("wizard.error_duration");
    expect(durationHours(form("1"))).toBe(24);
    expect(durationHours(form("10"))).toBe(240);
    expect(durationHours(form("365"))).toBe(8760);
    expect(buildAnswers(form("45")).duration_hours).toBe(1080);
  });
});

describe("pets", () => {
  it("needs a name and non-negative numbers (comma or dot)", () => {
    const f = { ...defaultForm(), pets: [{ name: " ", type: "", food: "x", water: "" }] };
    expect(petErrors(f)).toEqual([
      { name: "wizard.error_pet_name", food: "wizard.error_amount", water: "wizard.error_amount" },
    ]);
    const ok = { ...f, pets: [{ name: " Rex ", type: " dog ", food: "200", water: "0,5" }] };
    expect(petErrors(ok)).toEqual([{}]);
    expect(buildAnswers(ok).pets).toEqual([
      { name: "Rex", type: "dog", food_grams_per_day: 200, water_liters_per_day: 0.5 },
    ]);
    expect(decimal("-1")).toBeNull();
    expect(decimal("1e3")).toBeNull();
  });
});

describe("answers from saved settings (item-only dialog)", () => {
  const base = { number_of_people: 4, duration_hours: 168 } as SettingsDto;

  it("reads age groups, the duration in hours and pets", () => {
    const { answers, context } = answersFromSettings({
      ...base,
      age_categories: [
        { key: "adults", count: 2, calories_per_day: 2200, water_liters_per_day: 3 },
        { key: "children", count: 1, calories_per_day: 1800, water_liters_per_day: 3 },
      ],
      pets: [{ id: "p", name: "Rex", type: "dog", food_grams_per_day: 200, water_liters_per_day: 0.5 }],
    });
    expect(answers.counts).toEqual({ adults: 2, children: 1, babies_toddlers: 0, seniors: 0 });
    expect(answers.duration_hours).toBe(168);
    expect(answers.pets).toEqual([
      { name: "Rex", type: "dog", food_grams_per_day: 200, water_liters_per_day: 0.5 },
    ]);
    expect(context).toMatchObject({ assumed: false, days: 7, pets: 1 });
  });

  it("reads a legacy headcount as adults and keeps an odd duration", () => {
    const { answers, context } = answersFromSettings({ ...base, duration_hours: 100 });
    expect(answers.counts.adults).toBe(4);
    expect(answers.duration_hours).toBe(100);
    expect(context.days).toBe(4.2);
  });

  it("assumes two adults for a household without people and says so", () => {
    for (const settings of [{ ...base, number_of_people: null } as SettingsDto, null]) {
      const { answers, context } = answersFromSettings(settings);
      expect(answers.counts.adults).toBe(2);
      expect(context.assumed).toBe(true);
    }
  });

  it("keeps every value inside what the server accepts", () => {
    const high = answersFromSettings({ ...base, duration_hours: 99999 } as SettingsDto);
    expect(high.answers.duration_hours).toBe(8760);
    const low = answersFromSettings({ ...base, duration_hours: 3 } as SettingsDto);
    expect(low.answers.duration_hours).toBe(24);
    const odd = answersFromSettings({
      ...base,
      pets: [{ id: "p", name: "", food_grams_per_day: -1, water_liters_per_day: NaN }],
    } as SettingsDto);
    expect(odd.answers.pets).toEqual([
      { name: "Pet", type: "", food_grams_per_day: 0, water_liters_per_day: 0 },
    ]);
  });
});

describe("selection", () => {
  it("selects suggested rows, never owned or stored-ignored ones", () => {
    const s = buildSelection(PREVIEW, emptyChoice());
    expect(s.selected).toEqual({
      water_food: ["drinking_water", "food_ready_to_eat"],
      go_bag: ["emergency_cash"],
    });
    expect(s.ignored).toEqual({});
    expect(s.selectedCount).toBe(3);
    expect(s.existingCount).toBe(1);
  });

  it("moves an ignored row from selected to ignored, and an unchecked one to neither", () => {
    const choice = {
      ...emptyChoice(),
      ignoredNow: new Set(["water_food/food_ready_to_eat"]),
      unchecked: new Set(["go_bag/emergency_cash"]),
    };
    const s = buildSelection(PREVIEW, choice);
    expect(s.selected).toEqual({ water_food: ["drinking_water"] });
    expect(s.ignored).toEqual({ water_food: ["food_ready_to_eat"] });
  });

  it("selects a restored row, and never lists a key in both", () => {
    const choice = { ...emptyChoice(), restored: new Set(["water_food/can_opener"]) };
    const s = buildSelection(PREVIEW, choice);
    expect(s.selected.water_food).toContain("can_opener");
    for (const [tid, keys] of Object.entries(s.ignored)) {
      expect(keys.filter((k) => s.selected[tid]?.includes(k))).toEqual([]);
    }
  });

  it("only sends rows the latest preview shows", () => {
    const smaller: WizardPreviewDto = {
      ...PREVIEW,
      templates: PREVIEW.templates.map((t) => ({ ...t, items: t.items.filter((r) => r.key !== "drinking_water") })),
    };
    const choice = { ...emptyChoice(), ignoredNow: new Set(["water_food/drinking_water"]) };
    expect(buildSelection(smaller, choice).ignored).toEqual({});
  });

  it("names row states and the rows a template toggle controls", () => {
    const items = PREVIEW.templates[0]!.items;
    expect(items.map((r) => rowState("water_food", r, emptyChoice()))).toEqual([
      "selected",
      "selected",
      "ignored",
    ]);
    expect(toggleableIds("water_food", items, emptyChoice())).toEqual([
      "water_food/drinking_water",
      "water_food/food_ready_to_eat",
    ]);
  });
});

describe("texts and errors", () => {
  it("picks Dutch for nl and English otherwise", () => {
    expect(previewText(PREVIEW, "review_reminder", "nl-NL")).toBe("Controleer je pakket elke 6 maanden.");
    expect(previewText(PREVIEW, "review_reminder", "en")).toBe("Check your kit every 6 months.");
    expect(previewText(PREVIEW, "unknown", "en")).toBe("");
    expect(previewText(null, "review_reminder", "en")).toBe("");
  });

  it("maps websocket error codes to messages", () => {
    expect(errorCode({ code: "inventory_full" })).toBe("inventory_full");
    expect(errorCode("x")).toBeUndefined();
    expect(applyErrorKey("inventory_full")).toBe("wizard.error_full");
    expect(applyErrorKey("apply_failed")).toBe("wizard.error_apply");
    expect(applyErrorKey("invalid_format")).toBe("wizard.error_invalid");
    expect(applyErrorKey("unauthorized")).toBe("wizard.error_unauthorized");
    expect(applyErrorKey("boom")).toBe("wizard.error_generic");
  });
});


describe("guidance, details and units", () => {
  it("counts a country as verified only when the server says so", () => {
    expect(guidanceVerified({ guidance: { verified: true, country: "NL" } })).toBe(true);
    expect(guidanceVerified({ guidance: { verified: false, country: "CH" } })).toBe(false);
    expect(guidanceVerified({})).toBe(false);
    expect(guidanceVerified(null)).toBe(false);
  });

  it("labels a row official only for an official basis in a verified country", () => {
    expect(rowIsOfficial({ basis: "official" }, true)).toBe(true);
    expect(rowIsOfficial({ basis: "official" }, false)).toBe(false);
    expect(rowIsOfficial({ basis: "suggestion" }, true)).toBe(false);
    expect(rowIsOfficial({ basis: "suggestion" }, false)).toBe(false);
  });

  const texts = {
    listedBy: "Listed by:",
    noSource: "Our addition, not on public lists.",
    estimate: "Quantity is an estimate. You can change it after setup by editing the item in your inventory.",
    official: "Minimum recommended by the EU.",
    hint: "",
  };

  it("builds the row detail without claiming more than the data", () => {
    expect(rowDetailLines({ basis: "suggestion", sources: [] }, true, texts)).toEqual([
      "Our addition, not on public lists.",
      "Quantity is an estimate. You can change it after setup by editing the item in your inventory.",
    ]);
    expect(rowDetailLines({ basis: "official", sources: ["S1"] }, true, { ...texts, hint: "Note." })).toEqual([
      "Listed by: Denk Vooruit / Rijksoverheid (NL)",
      "Minimum recommended by the EU.",
      "Note.",
    ]);
    expect(rowDetailLines({ basis: "suggestion", sources: ["S4", "S1"] }, true, { ...texts, language: "nl" })[0]).toBe(
      "Listed by: Denk Vooruit / Rijksoverheid (NL), Rode Kruis (NL)",
    );
    // Not verified: an official-basis row reads as an estimate.
    expect(rowDetailLines({ basis: "official", sources: ["S1"] }, false, texts)[1]).toBe(texts.estimate);
  });

  it("previews the custom duration in hours, only while it is valid", () => {
    const form = { durationChoice: CUSTOM, customDuration: "3" };
    expect(customHours(form)).toBe(72);
    expect(customHours({ ...form, customDuration: "0" })).toBeNull();
    expect(customHours({ ...form, customDuration: "366" })).toBeNull();
    expect(customHours({ durationChoice: "72", customDuration: "3" })).toBeNull();
  });

  it("picks the right plural of a unit", () => {
    expect(unitKey("piece", 1, "en")).toBe("unit.piece_one");
    expect(unitKey("piece", 2, "en")).toBe("unit.piece_other");
    expect(unitKey("piece", 0, "nl")).toBe("unit.piece_other");
    expect(unitKey("piece", 1.5, "en")).toBe("unit.piece_other");
    expect(unitKey("barrel", 2, "en")).toBeNull();
  });
});
