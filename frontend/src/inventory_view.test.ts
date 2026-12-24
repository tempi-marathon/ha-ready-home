import { describe, expect, it } from "vitest";
import type { InventoryItemDto, SettingsDto, Snapshot } from "./api";
import {
  filterAndSortItems,
  formatItemMeasure,
  itemGramsOnHand,
  itemStatus,
  parseDecimal,
  sanitizeDecimal,
  measurePayload,
  readinessKind,
  showCaloriesField,
  sortedOptionList,
  validateMeasureFields,
} from "./inventory_view";

function item(
  overrides: Partial<InventoryItemDto> & Pick<InventoryItemDto, "id" | "name">,
): InventoryItemDto {
  return {
    quantity: 1,
    desired_quantity: 0,
    unit: "piece",
    location: "",
    category: "",
    priority: "important",
    expiry_date: null,
    ...overrides,
  };
}

const settings: SettingsDto = {
  number_of_people: 2,
  duration_hours: 72,
  water_liters_per_person_per_day: 3,
  calories_per_person_per_day: 2000,
  locations: ["Garage", "Pantry"],
  categories: ["Food", "Water", "Medical"],
  food_categories: ["Food"],
  water_categories: ["Water"],
  expiring_days: 30,
  urgent_days: 7,
};

const emptyBuckets: Snapshot["buckets"] = {
  expired: [],
  within_urgent: [],
  within_expiring: [],
  low_stock: [],
};

describe("readinessKind", () => {
  it("maps food and water categories case-insensitively", () => {
    expect(readinessKind("Food", settings)).toBe("food");
    expect(readinessKind(" water ", settings)).toBe("water");
    expect(readinessKind("Medical", settings)).toBe("none");
    expect(readinessKind("", settings)).toBe("none");
    expect(readinessKind("Food", null)).toBe("none");
  });
});

describe("readinessKind with pet food", () => {
  const withPets: SettingsDto = { ...settings, pet_food_categories: ["Pet food"] };

  it("maps the pet food category case-insensitively", () => {
    expect(readinessKind("pet FOOD", withPets)).toBe("pet_food");
    expect(readinessKind("Food", withPets)).toBe("food");
  });

  it("keeps water and food ahead of pet food when a name is listed twice", () => {
    const both: SettingsDto = { ...settings, pet_food_categories: ["Food", "Water", "Treats"] };
    expect(readinessKind("Food", both)).toBe("food");
    expect(readinessKind("Water", both)).toBe("water");
    expect(readinessKind("Treats", both)).toBe("pet_food");
  });

  it("reads a response without pet_food_categories as unmapped", () => {
    expect(readinessKind("Pet food", settings)).toBe("none");
  });
});

describe("pet food measures", () => {
  it("shows grams, converting kilograms", () => {
    const grams = item({
      id: "g", name: "Kibble", quantity: 2, contents_per_unit: 500, contents_unit: "gram",
    });
    const kg = item({
      id: "k", name: "Bag", quantity: 2, contents_per_unit: 1.5, contents_unit: "kilogram",
    });
    const legacy = item({ id: "l", name: "Loose", quantity: 3, unit: "kilogram" });
    const liquid = item({
      id: "m", name: "Milk", quantity: 1, contents_per_unit: 1, contents_unit: "liter",
    });
    expect(formatItemMeasure(grams, "pet_food")).toBe("1000 g");
    expect(formatItemMeasure(kg, "pet_food")).toBe("3000 g");
    expect(formatItemMeasure(legacy, "pet_food")).toBe("3000 g");
    expect(formatItemMeasure(liquid, "pet_food")).toBe("");
    expect(itemGramsOnHand(item({ id: "x", name: "?" }))).toBeNull();
  });

  it("requires gram or kilogram contents and no calories", () => {
    expect(
      validateMeasureFields("pet_food", {
        contents_per_unit: "",
        contents_unit: "",
        calories_per_content: "",
      }),
    ).toEqual({
      contents_per_unit: expect.any(String),
      contents_unit: expect.any(String),
    });
    expect(
      validateMeasureFields("pet_food", {
        contents_per_unit: "2",
        contents_unit: "liter",
        calories_per_content: "",
      }),
    ).toEqual({ contents_unit: expect.any(String) });
    expect(
      validateMeasureFields("pet_food", {
        contents_per_unit: "2",
        contents_unit: "kilogram",
        calories_per_content: "",
      }),
    ).toEqual({});
  });

  it("saves contents and clears calories, and hides the calories field", () => {
    expect(
      measurePayload("pet_food", {
        contents_per_unit: "2",
        contents_unit: "kilogram",
        calories_per_content: "3",
      }),
    ).toEqual({
      contents_per_unit: 2,
      contents_unit: "kilogram",
      calories_per_content: null,
      calories_per_unit: null,
    });
    expect(showCaloriesField("pet_food")).toBe(false);
  });

  it("filters the list by pet food", () => {
    const withPets: SettingsDto = { ...settings, pet_food_categories: ["Pet food"] };
    const items = [
      item({ id: "1", name: "Kibble", category: "Pet food" }),
      item({ id: "2", name: "Rice", category: "Food" }),
    ];
    const result = filterAndSortItems(
      items,
      emptyBuckets,
      withPets,
      {
        search: "",
        filterStatus: "all",
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "pet_food",
        sort: "name",
      },
    );
    expect(result.map((i) => i.id)).toEqual(["1"]);
  });
});

describe("formatItemMeasure", () => {
  it("shows kcal for food and liters for water", () => {
    const food = item({
      id: "f",
      name: "Rice",
      quantity: 2,
      contents_per_unit: 500,
      contents_unit: "gram",
      calories_per_content: 3.5,
    });
    const water = item({
      id: "w",
      name: "Water",
      quantity: 4,
      contents_per_unit: 1.5,
      contents_unit: "liter",
    });
    expect(formatItemMeasure(food, "food")).toBe("3500 kcal");
    expect(formatItemMeasure(water, "water")).toBe("6 L");
  });

  it("shows kcal and/or liters for unmapped categories", () => {
    const both = item({
      id: "m",
      name: "Gel",
      quantity: 2,
      contents_per_unit: 0.5,
      contents_unit: "liter",
      calories_per_content: 100,
    });
    expect(formatItemMeasure(both, "none")).toBe("100 kcal · 1 L");
    expect(
      formatItemMeasure(
        item({
          id: "c",
          name: "Cream",
          quantity: 1,
          contents_per_unit: 100,
          contents_unit: "gram",
          calories_per_content: 2,
        }),
        "none",
      ),
    ).toBe("200 kcal");
    expect(formatItemMeasure(item({ id: "x", name: "Empty" }), "none")).toBe(
      "",
    );
  });
});

describe("validateMeasureFields", () => {
  it("requires contents and calories for food", () => {
    expect(
      validateMeasureFields("food", {
        contents_per_unit: "",
        contents_unit: "",
        calories_per_content: "",
      }),
    ).toMatchObject({
      contents_per_unit: expect.any(String),
      contents_unit: expect.any(String),
      calories_per_content: expect.any(String),
    });
  });

  it("allows empty measures for unmapped, but requires both when one is set", () => {
    expect(
      validateMeasureFields("none", {
        contents_per_unit: "",
        contents_unit: "",
        calories_per_content: "",
      }),
    ).toEqual({});
    expect(
      validateMeasureFields("none", {
        contents_per_unit: "100",
        contents_unit: "",
        calories_per_content: "",
      }),
    ).toMatchObject({ contents_unit: expect.any(String) });
    expect(
      validateMeasureFields("none", {
        contents_per_unit: "100",
        contents_unit: "gram",
        calories_per_content: "2",
      }),
    ).toEqual({});
  });
});

describe("measurePayload", () => {
  it("keeps optional measures for unmapped categories", () => {
    expect(
      measurePayload("none", {
        contents_per_unit: "100",
        contents_unit: "gram",
        calories_per_content: "2.5",
      }),
    ).toEqual({
      contents_per_unit: 100,
      contents_unit: "gram",
      calories_per_content: 2.5,
    });
  });

  it("clears calories for water", () => {
    expect(
      measurePayload("water", {
        contents_per_unit: "1.5",
        contents_unit: "liter",
        calories_per_content: "999",
      }),
    ).toEqual({
      contents_per_unit: 1.5,
      contents_unit: "liter",
      calories_per_content: null,
      calories_per_unit: null,
    });
  });

  it("clears empty unmapped measures", () => {
    expect(
      measurePayload("none", {
        contents_per_unit: "",
        contents_unit: "",
        calories_per_content: "",
      }),
    ).toEqual({
      contents_per_unit: null,
      contents_unit: null,
      liters_per_unit: null,
      calories_per_content: null,
      calories_per_unit: null,
    });
  });
});

describe("showCaloriesField", () => {
  it("hides calories only for water", () => {
    expect(showCaloriesField("food")).toBe(true);
    expect(showCaloriesField("none")).toBe(true);
    expect(showCaloriesField("water")).toBe(false);
  });
});

describe("itemStatus", () => {
  it("returns bucket-derived status labels", () => {
    const expired = item({ id: "e", name: "Old" });
    const urgent = item({ id: "u", name: "Soon" });
    const low = item({ id: "l", name: "Low" });
    const ok = item({ id: "o", name: "Ok" });
    const buckets: Snapshot["buckets"] = {
      expired: [expired],
      within_urgent: [urgent],
      within_expiring: [],
      low_stock: [low],
    };
    expect(itemStatus(expired, buckets)).toBe("expired");
    expect(itemStatus(urgent, buckets)).toBe("urgent");
    expect(itemStatus(low, buckets)).toBe("low");
    expect(itemStatus(ok, buckets)).toBe("");
    expect(itemStatus(ok, null)).toBe("");
  });
});

describe("filterAndSortItems", () => {
  const rice = item({
    id: "1",
    name: "Rice",
    location: "Pantry",
    category: "Food",
    quantity: 5,
    expiry_date: "2027-01-01",
    notes: "bag",
  });
  const water = item({
    id: "2",
    name: "Bottled water",
    location: "Garage",
    category: "Water",
    quantity: 2,
    barcode: "999",
    expiry_date: "2026-06-01",
  });
  const gauze = item({
    id: "3",
    name: "Gauze",
    location: "Pantry",
    category: "Medical",
    quantity: 10,
    expiry_date: null,
  });
  const items = [rice, water, gauze];

  it("filters by search across name/location/category/barcode/notes", () => {
    expect(
      filterAndSortItems(items, emptyBuckets, settings, {
        search: "garage",
        filterStatus: "all",
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "",
        sort: "name",
      }).map((i) => i.id),
    ).toEqual(["2"]);
    expect(
      filterAndSortItems(items, emptyBuckets, settings, {
        search: "999",
        filterStatus: "all",
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "",
        sort: "name",
      }).map((i) => i.id),
    ).toEqual(["2"]);
    expect(
      filterAndSortItems(items, emptyBuckets, settings, {
        search: "bag",
        filterStatus: "all",
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "",
        sort: "name",
      }).map((i) => i.id),
    ).toEqual(["1"]);
  });

  it("filters by location, category, and readiness", () => {
    expect(
      filterAndSortItems(items, emptyBuckets, settings, {
        search: "",
        filterStatus: "all",
        filterLocation: "Pantry",
        filterCategory: "",
        filterReadiness: "",
        sort: "name",
      }).map((i) => i.name),
    ).toEqual(["Gauze", "Rice"]);
    expect(
      filterAndSortItems(items, emptyBuckets, settings, {
        search: "",
        filterStatus: "all",
        filterLocation: "",
        filterCategory: "Water",
        filterReadiness: "",
        sort: "name",
      }).map((i) => i.id),
    ).toEqual(["2"]);
    expect(
      filterAndSortItems(items, emptyBuckets, settings, {
        search: "",
        filterStatus: "all",
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "food",
        sort: "name",
      }).map((i) => i.id),
    ).toEqual(["1"]);
  });

  it("filters by bucket status", () => {
    const buckets: Snapshot["buckets"] = {
      expired: [water],
      within_urgent: [rice],
      within_expiring: [],
      low_stock: [gauze],
    };
    expect(
      filterAndSortItems(items, buckets, settings, {
        search: "",
        filterStatus: "expired",
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "",
        sort: "name",
      }).map((i) => i.id),
    ).toEqual(["2"]);
    expect(
      filterAndSortItems(items, buckets, settings, {
        search: "",
        filterStatus: "expiring",
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "",
        sort: "name",
      }).map((i) => i.id),
    ).toEqual(["1"]);
    expect(
      filterAndSortItems(items, buckets, settings, {
        search: "",
        filterStatus: "low_stock",
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "",
        sort: "name",
      }).map((i) => i.id),
    ).toEqual(["3"]);
  });

  it("has urgent and expiring_soon status values next to the original expiring (both windows)", () => {
    const buckets: Snapshot["buckets"] = {
      expired: [water],
      within_urgent: [rice],
      within_expiring: [gauze],
      low_stock: [],
    };
    const view = (filterStatus: string | string[]) =>
      filterAndSortItems(items, buckets, settings, {
        search: "",
        filterStatus,
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "",
        sort: "name",
      }).map((i) => i.id);
    expect(view("urgent")).toEqual(["1"]);
    expect(view("expiring_soon")).toEqual(["3"]);
    expect(view("expiring").sort()).toEqual(["1", "3"]);
    expect(view(["urgent", "expiring_soon"]).sort()).toEqual(["1", "3"]);
    // A snapshot without the lists (an older backend) matches nothing instead of failing.
    expect(
      filterAndSortItems(items, undefined, settings, {
        search: "",
        filterStatus: "urgent",
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "",
        sort: "name",
      }),
    ).toEqual([]);
  });

  it("matches any of several selected statuses", () => {
    const buckets: Snapshot["buckets"] = {
      expired: [water],
      within_urgent: [rice],
      within_expiring: [],
      low_stock: [gauze],
    };
    const view = (filterStatus: string[]) =>
      filterAndSortItems(items, buckets, settings, {
        search: "",
        filterStatus,
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "",
        sort: "name",
      }).map((i) => i.id);
    expect(view(["expired", "low_stock"]).sort()).toEqual(["2", "3"]);
    expect(view(["expired", "expiring", "low_stock"]).sort()).toEqual(["1", "2", "3"]);
    expect(view([])).toHaveLength(items.length);
  });

  it("sorts by name, quantity, and expiry", () => {
    expect(
      filterAndSortItems(items, emptyBuckets, settings, {
        search: "",
        filterStatus: "all",
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "",
        sort: "name",
      }).map((i) => i.name),
    ).toEqual(["Bottled water", "Gauze", "Rice"]);
    expect(
      filterAndSortItems(items, emptyBuckets, settings, {
        search: "",
        filterStatus: "all",
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "",
        sort: "quantity",
      }).map((i) => i.id),
    ).toEqual(["2", "1", "3"]);
    expect(
      filterAndSortItems(items, emptyBuckets, settings, {
        search: "",
        filterStatus: "all",
        filterLocation: "",
        filterCategory: "",
        filterReadiness: "",
        sort: "expiry",
      }).map((i) => i.id),
    ).toEqual(["2", "1", "3"]);
  });
});

describe("sortedOptionList", () => {
  it("sorts alphabetically and dedupes", () => {
    expect(sortedOptionList(["Zebra", "apple", "Banana", "apple"])).toEqual([
      "apple",
      "Banana",
      "Zebra",
    ]);
  });

  it("appends current when missing then sorts", () => {
    expect(sortedOptionList(["Pantry"], "Garage")).toEqual([
      "Garage",
      "Pantry",
    ]);
  });
});

describe("sanitizeDecimal", () => {
  it("keeps digits and the first comma or dot only", () => {
    expect(sanitizeDecimal("12")).toBe("12");
    expect(sanitizeDecimal("1,5")).toBe("1,5");
    expect(sanitizeDecimal("2.25")).toBe("2.25");
    expect(sanitizeDecimal("12abc")).toBe("12");
    expect(sanitizeDecimal("-3 kg")).toBe("3");
    expect(sanitizeDecimal("1.2.3")).toBe("1.23");
    expect(sanitizeDecimal("1,2.3")).toBe("1,23");
    expect(sanitizeDecimal("e")).toBe("");
  });
});

describe("parseDecimal", () => {
  it("accepts digits with one comma or dot and rejects everything else", () => {
    expect(parseDecimal("12")).toBe(12);
    expect(parseDecimal(" 1,5 ")).toBe(1.5);
    expect(parseDecimal("2.25")).toBe(2.25);
    expect(parseDecimal(".5")).toBe(0.5);
    for (const bad of ["", "12abc", "1e3", "-1", "0x10", "1.2.3", "1 2"]) {
      expect(parseDecimal(bad)).toBeNaN();
    }
  });
});
