import { afterEach, describe, expect, it } from "vitest";
import "./panel";
import {
  CABIN,
  HOME,
  PREVIEW,
  createFake,
  mountWith,
  pickHousehold,
  settle,
  switcherOf,
  type PanelEl,
} from "./household_test_utils";
import type { HouseholdDto } from "./api";

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
});

const PENDING: HouseholdDto = { ...HOME, setup_pending: true };
const CABIN_PENDING: HouseholdDto = { ...CABIN, setup_pending: true };

type Wizard = HTMLElement & { updateComplete: Promise<boolean> };

const wizardOf = (el: HTMLElement) =>
  el.shadowRoot!.querySelector<Wizard>("ready-home-wizard");
const rootOf = (el: HTMLElement) => wizardOf(el)!.shadowRoot!;
/** What the user reads: text plus the error and hint attributes of the library inputs. */
const text = (el: HTMLElement) => {
  const root = rootOf(el);
  const attrs = Array.from(root.querySelectorAll("hpu-input"))
    .flatMap((i) => [i.getAttribute("error"), i.getAttribute("hint")])
    .filter(Boolean);
  return `${root.textContent ?? ""} ${attrs.join(" ")}`.replace(/\s+/g, " ");
};

/** Library controls handle clicks on the native control inside their shadow root. */
const press = (el: Element | null | undefined) =>
  (el?.shadowRoot?.querySelector<HTMLElement>("button, input") ?? (el as HTMLElement)).click();

async function flush(el: PanelEl) {
  await settle(el);
  await wizardOf(el)?.updateComplete;
  await settle(el);
}

async function click(el: PanelEl, selector: string) {
  const target = rootOf(el).querySelector(selector);
  expect(target, selector).not.toBeNull();
  press(target);
  await flush(el);
}

async function typeInto(el: PanelEl, name: string, value: string, index = 0) {
  const input = rootOf(el).querySelectorAll(`hpu-input[name="${name}"]`)[index] as HTMLElement & {
    value: string;
  };
  expect(input, name).toBeDefined();
  input.value = value;
  input.dispatchEvent(new CustomEvent("hpu-input", { detail: { value }, bubbles: true }));
  await flush(el);
}

async function chooseDuration(el: PanelEl, value: string) {
  const group = rootOf(el).querySelector(".duration-choice") as HTMLElement;
  group.dispatchEvent(new CustomEvent("hpu-change", { detail: { value }, bubbles: true }));
  await flush(el);
}

const ofType = (fake: ReturnType<typeof createFake>, type: string) => fake.ofType(type);

/** Walk a pending household with two adults to the minimum-set step. */
async function toItems(el: PanelEl) {
  await click(el, ".wizard-continue");
  await click(el, ".wizard-next"); // people
  await click(el, ".wizard-next"); // duration
  await click(el, ".wizard-next"); // pets
}

describe("first run on a pending household (admin)", () => {
  it("shows step 0 with Skip and Continue instead of the inventory", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    expect(wizardOf(el)).not.toBeNull();
    expect(text(el)).toContain("Welcome to your new household");
    expect(rootOf(el).querySelector(".wizard-skip")).not.toBeNull();
    expect(rootOf(el).querySelector(".wizard-continue")).not.toBeNull();
    expect(el.shadowRoot!.querySelector("hpu-stat-card")).toBeNull();
    expect(el.shadowRoot!.querySelector("hpu-data-table")).toBeNull();
    // A single household: still no switcher.
    expect(switcherOf(el)).toBeNull();
  });

  it("reads the pending flag from the households list, not from the cached settings", async () => {
    const fake = createFake({ households: [PENDING], settings: { setup_pending: false } as never });
    const el = await mountWith(fake.hass);
    expect(wizardOf(el)).not.toBeNull();
  });

  it("Skip marks the household done without creating anything", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-skip");
    expect(ofType(fake, "ready_home/wizard/complete")).toEqual([
      { type: "ready_home/wizard/complete", config_entry_id: "home1" },
    ]);
    expect(ofType(fake, "ready_home/wizard/apply")).toEqual([]);
    expect(wizardOf(el)).toBeNull();
    expect(el.shadowRoot!.querySelector("hpu-stat-card")).not.toBeNull();
  });

  it("Skip failing keeps the household pending with a message", async () => {
    const fake = createFake({
      households: [PENDING],
      wizard: { completeError: { code: "unauthorized", message: "no" } },
    });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-skip");
    expect(wizardOf(el)).not.toBeNull();
    expect(text(el)).toContain("Only a Home Assistant administrator can do this.");
  });

  it("walks the steps in order and applies with answers, selection and ignores", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-continue");
    expect(text(el)).toContain("Step 1 of 5");
    expect(text(el)).toContain("Who lives here?");
    await typeInto(el, "count_children", "1");
    await click(el, ".wizard-next");
    expect(text(el)).toContain("How long do you want to be prepared for?");
    await chooseDuration(el, "168");
    await click(el, ".wizard-next");
    expect(text(el)).toContain("Pets");
    await click(el, ".pet-add");
    await typeInto(el, "pet_name", "Rex");
    await typeInto(el, "pet_food", "200");
    await typeInto(el, "pet_water", "0,5");
    await click(el, ".wizard-next");

    const answers = {
      counts: { adults: 2, children: 1, babies_toddlers: 0, seniors: 0 },
      duration_hours: 168,
      pets: [{ name: "Rex", type: "", food_grams_per_day: 200, water_liters_per_day: 0.5 }],
    };
    const previews = ofType(fake, "ready_home/wizard/preview");
    expect(previews.at(-1)).toEqual({
      type: "ready_home/wizard/preview",
      config_entry_id: "home1",
      answers,
    });
    expect(text(el)).toContain("Minimum set");
    expect(text(el)).toContain("Water and food");
    expect(text(el)).toContain("Go bag");

    // Ignore the food row; restore the stored-ignored can opener.
    await click(el, '[data-row="water_food/food_ready_to_eat"] .row-ignore');
    await click(el, ".ignored-toggle");
    await click(el, '[data-row="water_food/can_opener"] .row-restore');
    await click(el, ".wizard-next");

    expect(text(el)).toContain("Review");
    expect(text(el)).toContain("18 L");
    expect(text(el)).toContain("33,000 kcal");
    expect(text(el)).toContain("Generic guidance, not medical advice.");
    expect(text(el)).toContain("Check your kit every 6 months.");
    await click(el, ".wizard-apply");

    expect(ofType(fake, "ready_home/wizard/apply")).toEqual([
      {
        type: "ready_home/wizard/apply",
        config_entry_id: "home1",
        answers,
        selected: {
          water_food: ["drinking_water", "can_opener"],
          go_bag: ["emergency_cash"],
        },
        ignored: { water_food: ["food_ready_to_eat"] },
      },
    ]);
    expect(wizardOf(el)).toBeNull();
    expect(el.shadowRoot!.querySelector("hpu-stat-card")).not.toBeNull();
    expect(el.shadowRoot!.textContent).toContain("Added 3, skipped 1.");
  });

  it("validates each step before moving on", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-continue");
    await typeInto(el, "count_adults", "0");
    await click(el, ".wizard-next");
    expect(text(el)).toContain("Enter at least one person.");
    expect(text(el)).toContain("Step 1 of 5");
    await typeInto(el, "count_adults", "51");
    await click(el, ".wizard-next");
    expect(text(el)).toContain("Enter whole numbers from 0 to 50.");
    await typeInto(el, "count_adults", "3");
    await click(el, ".wizard-next");
    expect(text(el)).toContain("Step 2 of 5");
    // No preview or apply happened while answers were invalid.
    expect(ofType(fake, "ready_home/wizard/apply")).toEqual([]);
  });

  it("offers the four presets and a custom duration limited to 24 to 720 hours", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-continue");
    await click(el, ".wizard-next");
    const group = rootOf(el).querySelector(".duration-choice") as HTMLElement & {
      options: { value: string; label: string }[];
      value: string;
    };
    expect(group.options.map((o) => o.value)).toEqual(["72", "168", "336", "720", "custom"]);
    expect(group.value).toBe("72");
    // The 72 hour note comes from the server texts.
    expect(text(el)).toContain("72 hours is the official Dutch and EU minimum; longer is optional.");
    await chooseDuration(el, "custom");
    for (const bad of ["23", "721", ""]) {
      await typeInto(el, "custom_duration", bad);
      await click(el, ".wizard-next");
      expect(text(el)).toContain("Choose a duration of 24 to 720 hours.");
    }
    await typeInto(el, "custom_duration", "24");
    await click(el, ".wizard-next");
    expect(text(el)).toContain("Step 3 of 5");
  });

  it("shows the pet water hint and has no weight or medication questions", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-continue");
    await click(el, ".wizard-next");
    await click(el, ".wizard-next");
    await click(el, ".pet-add");
    const names = Array.from(rootOf(el).querySelectorAll("hpu-input")).map((i) => i.getAttribute("name"));
    expect(names).toEqual(["pet_name", "pet_type", "pet_food", "pet_water"]);
    const water = rootOf(el).querySelector('hpu-input[name="pet_water"]')!;
    expect(water.getAttribute("hint")).toBe("About 50 ml per kg per day.");
    const all = text(el).toLowerCase();
    expect(all).not.toContain("weight (");
    expect(all).not.toContain("medication");
    expect(all).not.toContain("medical needs");
    // A pet needs a name.
    await click(el, ".wizard-next");
    expect(text(el)).toContain("Enter a name.");
  });

  it("labels each row with its basis, sources and hint, and shows owned rows only as a count", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    await toItems(el);
    const badge = (id: string) =>
      rootOf(el).querySelector(`[data-row="${id}"] hpu-badge`)!.textContent!.trim();
    expect(badge("water_food/drinking_water")).toBe("Official advice");
    expect(badge("water_food/food_ready_to_eat")).toBe("Our suggestion");
    expect(badge("go_bag/emergency_cash")).toBe("Official advice");
    const water = rootOf(el).querySelector('[data-row="water_food/drinking_water"]')!;
    expect(water.textContent).toContain("Includes cooking and hygiene.");
    expect(water.textContent).toContain("Rijksoverheid");
    expect(rootOf(el).querySelector('[data-row="water_food/food_ready_to_eat"]')!.textContent).toContain(
      "Our own suggestion",
    );
    expect(rootOf(el).querySelector('[data-row="go_bag/emergency_cash"] .row-qty')!.textContent).toBe(
      "EUR 170",
    );
    expect(rootOf(el).querySelector('[data-row="go_bag/spare_keys"]')).toBeNull();
    expect(text(el)).toContain("1 suggested items are already in your inventory");
    // The stored ignore is hidden until asked for.
    expect(rootOf(el).querySelector('[data-row="water_food/can_opener"]')).toBeNull();
    expect(text(el)).toContain("Show ignored (1)");
    expect(rootOf(el).querySelector("a")!.getAttribute("href")).toContain("09-preparedness-sources.md");
  });

  it("shows Dutch texts for a Dutch user", async () => {
    const fake = createFake({ households: [PENDING] });
    (fake.hass as unknown as { language: string; locale: { language: string } }).language = "nl";
    (fake.hass as unknown as { locale: { language: string } }).locale = { language: "nl" };
    const el = await mountWith(fake.hass);
    expect(text(el)).toContain("Welkom bij je nieuwe huishouden");
    await toItems(el);
    expect(rootOf(el).querySelector('[data-row="water_food/drinking_water"] hpu-badge')!.textContent).toContain(
      "Officieel advies",
    );
    await click(el, ".wizard-next");
    expect(text(el)).toContain("Algemeen advies, geen medisch advies.");
  });

  it("goes back without losing the answers", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-continue");
    await typeInto(el, "count_seniors", "1");
    await click(el, ".wizard-next");
    await chooseDuration(el, "336");
    await click(el, ".wizard-back");
    const seniors = rootOf(el).querySelector('hpu-input[name="count_seniors"]') as HTMLElement & { value: string };
    expect(seniors.value).toBe("1");
    await click(el, ".wizard-next");
    expect((rootOf(el).querySelector(".duration-choice") as HTMLElement & { value: string }).value).toBe("336");
  });

  it("closing the panel mid-wizard saves nothing and the wizard shows again", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-continue");
    await typeInto(el, "count_adults", "4");
    el.remove();
    const again = await mountWith(fake.hass);
    expect(ofType(fake, "ready_home/wizard/apply")).toEqual([]);
    expect(ofType(fake, "ready_home/wizard/complete")).toEqual([]);
    expect(text(again)).toContain("Welcome to your new household");
  });
});

describe("errors keep the household pending and the answers", () => {
  const cases: [string, string][] = [
    ["inventory_full", "The inventory would go over its limit of 2000 items. Nothing was changed."],
    ["apply_failed", "Applying failed. Nothing was changed and your answers are kept; try again."],
    ["unauthorized", "Only a Home Assistant administrator can do this."],
    ["invalid_format", "Some answers were not accepted. Go back and check them."],
  ];
  for (const [code, message] of cases) {
    it(`shows a clear message for ${code}`, async () => {
      const fake = createFake({
        households: [PENDING],
        wizard: { applyError: { code, message: "backend text" } },
      });
      const el = await mountWith(fake.hass);
      await click(el, ".wizard-continue");
      await typeInto(el, "count_adults", "3");
      await click(el, ".wizard-next");
      await click(el, ".wizard-next");
      await click(el, ".wizard-next");
      await click(el, ".wizard-next");
      await click(el, ".wizard-apply");
      expect(rootOf(el).querySelector("[role=alert]")!.textContent).toContain(message);
      // Still pending, still on the review with the same answers; a retry works.
      expect(wizardOf(el)).not.toBeNull();
      expect(text(el)).toContain("Review");
      expect(text(el)).toContain("3 people");
      fake.wizard.applyError = null;
      await click(el, ".wizard-apply");
      expect(wizardOf(el)).toBeNull();
      expect(ofType(fake, "ready_home/wizard/apply")).toHaveLength(2);
    });
  }

  it("a failing preview can be retried", async () => {
    const fake = createFake({
      households: [PENDING],
      wizard: { previewError: { code: "boom", message: "kaput" } },
    });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-continue");
    await click(el, ".wizard-next");
    await click(el, ".wizard-next");
    await click(el, ".wizard-next");
    expect(rootOf(el).querySelector("[role=alert]")!.textContent).toContain("Something went wrong");
    fake.wizard.previewError = null;
    await click(el, ".wizard-retry");
    expect(text(el)).toContain("Minimum set");
    expect(rootOf(el).querySelector('[data-row="water_food/drinking_water"]')).not.toBeNull();
  });
});

describe("non-admin", () => {
  it("sees a notice instead of the wizard, with a link to Home Assistant", async () => {
    const fake = createFake({ households: [PENDING] });
    (fake.hass as unknown as { user: unknown }).user = { id: "u2", is_admin: false };
    const el = await mountWith(fake.hass);
    expect(wizardOf(el)).toBeNull();
    const notice = el.shadowRoot!.querySelector(".pending-notice")!;
    expect(notice.textContent).toContain("An administrator must finish setting up this household.");
    expect(notice.querySelector("a")!.getAttribute("href")).toBe(
      "/config/integrations/integration/ready_home",
    );
    expect(notice.textContent).toContain("remove it");
  });
});

describe("a pending household never traps the user (FR-020a)", () => {
  const twoOnePending = [HOME, CABIN_PENDING];

  async function mountOnPending(asAdmin = true) {
    const fake = createFake({ households: twoOnePending });
    (fake.hass as unknown as { user: unknown }).user = { id: "u", is_admin: asAdmin };
    const el = await mountWith(fake.hass);
    pickHousehold(el, "cabin1");
    await settle(el);
    await wizardOf(el)?.updateComplete;
    return { fake, el };
  }

  it("keeps the switcher visible and usable at step 0, mid-wizard and on the notice", async () => {
    const { fake, el } = await mountOnPending();
    expect(wizardOf(el)).not.toBeNull();
    expect(switcherOf(el)).not.toBeNull();
    await click(el, ".wizard-continue");
    expect(switcherOf(el)).not.toBeNull();
    expect(switcherOf(el)!.hasAttribute("disabled")).toBe(false);
    await toItems2(el);
    expect(switcherOf(el)).not.toBeNull();
    expect(switcherOf(el)!.hasAttribute("disabled")).toBe(false);
    void fake;

    const nonAdmin = await mountOnPendingNonAdmin();
    expect(nonAdmin.shadowRoot!.querySelector(".pending-notice")).not.toBeNull();
    expect(switcherOf(nonAdmin)).not.toBeNull();
    expect(switcherOf(nonAdmin)!.hasAttribute("disabled")).toBe(false);
  });

  async function toItems2(el: PanelEl) {
    await click(el, ".wizard-next");
    await click(el, ".wizard-next");
    await click(el, ".wizard-next");
  }

  async function mountOnPendingNonAdmin() {
    document.body.innerHTML = "";
    const { el } = await mountOnPending(false);
    return el;
  }

  it("switching away discards the answers; the household stays pending and the wizard returns", async () => {
    const { fake, el } = await mountOnPending();
    await click(el, ".wizard-continue");
    await typeInto(el, "count_adults", "6");
    pickHousehold(el, "home1");
    await settle(el);
    expect(wizardOf(el)).toBeNull();
    expect(el.shadowRoot!.querySelector("hpu-stat-card")).not.toBeNull();
    expect(itemsRequestFor(fake, "home1")).toBe(true);
    pickHousehold(el, "cabin1");
    await settle(el);
    await wizardOf(el)!.updateComplete;
    // Back at step 0 with fresh answers; nothing was applied, completed or saved.
    expect(text(el)).toContain("Welcome to your new household");
    await click(el, ".wizard-continue");
    const adults = rootOf(el).querySelector('hpu-input[name="count_adults"]') as HTMLElement & { value: string };
    expect(adults.value).toBe("2");
    expect(ofType(fake, "ready_home/wizard/apply")).toEqual([]);
    expect(ofType(fake, "ready_home/wizard/complete")).toEqual([]);
  });

  it("switching away also drops answers when the other household is pending too", async () => {
    const fake = createFake({ households: [PENDING, CABIN_PENDING] });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-continue");
    await typeInto(el, "count_adults", "6");
    pickHousehold(el, "cabin1");
    await settle(el);
    await wizardOf(el)!.updateComplete;
    expect(text(el)).toContain("Welcome to your new household");
    pickHousehold(el, "home1");
    await settle(el);
    await wizardOf(el)!.updateComplete;
    expect(text(el)).toContain("Welcome to your new household");
    expect(ofType(fake, "ready_home/wizard/complete")).toEqual([]);
  });

  it("skipping one household leaves the other pending", async () => {
    const fake = createFake({ households: [PENDING, CABIN_PENDING] });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-skip");
    expect(ofType(fake, "ready_home/wizard/complete")).toEqual([
      { type: "ready_home/wizard/complete", config_entry_id: "home1" },
    ]);
    expect(wizardOf(el)).toBeNull();
    pickHousehold(el, "cabin1");
    await settle(el);
    await wizardOf(el)!.updateComplete;
    expect(text(el)).toContain("Welcome to your new household");
  });

  it("lands on a remembered pending household without a redirect or a write", async () => {
    const fake = createFake({
      households: [HOME, CABIN_PENDING],
      userData: { ready_home: { household: "cabin1" } },
    });
    const el = await mountWith(fake.hass);
    expect(el._activeId).toBe("cabin1");
    expect(wizardOf(el)).not.toBeNull();
    expect(switcherOf(el)).not.toBeNull();
    expect(fake.ofType("frontend/set_user_data")).toEqual([]);
    expect(fake.userData.ready_home).toEqual({ household: "cabin1" });
  });

  it("a remembered pending household shows the notice to a non-admin", async () => {
    const fake = createFake({
      households: [HOME, CABIN_PENDING],
      userData: { ready_home: { household: "cabin1" } },
    });
    (fake.hass as unknown as { user: unknown }).user = { id: "u", is_admin: false };
    const el = await mountWith(fake.hass);
    expect(el._activeId).toBe("cabin1");
    expect(el.shadowRoot!.querySelector(".pending-notice")).not.toBeNull();
    expect(switcherOf(el)).not.toBeNull();
  });

  it("a second household added while the wizard is open shows the switcher and keeps the wizard", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    expect(switcherOf(el)).toBeNull();
    await click(el, ".wizard-continue");
    await typeInto(el, "count_adults", "5");
    fake.pushHouseholds([PENDING, CABIN]);
    await settle(el);
    expect(switcherOf(el)).not.toBeNull();
    expect(wizardOf(el)).not.toBeNull();
    const adults = rootOf(el).querySelector('hpu-input[name="count_adults"]') as HTMLElement & { value: string };
    expect(adults.value).toBe("5");
  });

  it("a wizard finished elsewhere makes the panel show the normal view", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    fake.pushHouseholds([HOME]);
    await settle(el);
    expect(wizardOf(el)).toBeNull();
    expect(el.shadowRoot!.querySelector("hpu-stat-card")).not.toBeNull();
  });
});

function itemsRequestFor(fake: ReturnType<typeof createFake>, id: string) {
  return fake.inventorySubs().some((s) => s.message.config_entry_id === id);
}

describe("households that are set up are never pending", () => {
  it("shows the normal view with no wizard", async () => {
    const fake = createFake({ households: [HOME, CABIN] });
    const el = await mountWith(fake.hass);
    expect(wizardOf(el)).toBeNull();
    expect(el.shadowRoot!.querySelector("hpu-stat-card")).not.toBeNull();
  });

  it("a household list without the flag (older backend) never shows the wizard", async () => {
    const { setup_pending: _a, ...bare } = HOME;
    const fake = createFake({ households: [bare as HouseholdDto] });
    const el = await mountWith(fake.hass);
    expect(wizardOf(el)).toBeNull();
  });
});

describe("Add from template (re-run on a household that is set up)", () => {
  const SAVED = {
    number_of_people: 4,
    duration_hours: 336,
    age_categories: [
      { key: "adults", count: 2, calories_per_day: 2200, water_liters_per_day: 3 },
      { key: "children", count: 1, calories_per_day: 1800, water_liters_per_day: 3 },
      { key: "babies_toddlers", count: 0, calories_per_day: 1000, water_liters_per_day: 3 },
      { key: "seniors", count: 1, calories_per_day: 1900, water_liters_per_day: 3 },
    ],
    pets: [{ id: "p1", name: "Rex", type: "dog", food_grams_per_day: 200, water_liters_per_day: 0.5 }],
  };

  async function openRerun(extra: Record<string, unknown> = {}) {
    const fake = createFake({ households: [HOME], settings: { ...SAVED, ...extra } as never });
    const el = await mountWith(fake.hass);
    (el as unknown as { _openWizard(): void })._openWizard();
    await settle(el);
    await wizardOf(el)!.updateComplete;
    return { fake, el };
  }

  it("opens a dialog on the people step (no step 0), prefilled from the saved settings", async () => {
    const { el } = await openRerun();
    const modal = rootOf(el).querySelector("hpu-modal")!;
    expect(modal.hasAttribute("fullscreen-mobile")).toBe(true);
    expect(modal.getAttribute("heading")).toBe("Add from template");
    expect(rootOf(el).querySelector(".wizard-skip")).toBeNull();
    expect(text(el)).toContain("Who lives here?");
    const val = (n: string) => (rootOf(el).querySelector(`hpu-input[name="${n}"]`) as HTMLElement & { value: string }).value;
    expect([val("count_adults"), val("count_children"), val("count_babies_toddlers"), val("count_seniors")]).toEqual([
      "2",
      "1",
      "0",
      "1",
    ]);
    expect(text(el)).toContain("only scale the suggestions");
    await click(el, ".wizard-next");
    expect((rootOf(el).querySelector(".duration-choice") as HTMLElement & { value: string }).value).toBe("336");
    await click(el, ".wizard-next");
    expect((rootOf(el).querySelector('hpu-input[name="pet_name"]') as HTMLElement & { value: string }).value).toBe("Rex");
  });

  it("prefills an unusual saved duration as a custom value", async () => {
    const { el } = await openRerun({ duration_hours: 100 });
    await click(el, ".wizard-next");
    expect((rootOf(el).querySelector(".duration-choice") as HTMLElement & { value: string }).value).toBe("custom");
    expect((rootOf(el).querySelector('hpu-input[name="custom_duration"]') as HTMLElement & { value: string }).value).toBe("100");
  });

  it("applies through wizard/apply only, reports the result and never touches settings", async () => {
    const { fake, el } = await openRerun();
    for (let i = 0; i < 3; i++) await click(el, ".wizard-next");
    await click(el, '[data-row="water_food/food_ready_to_eat"] .row-ignore');
    await click(el, ".wizard-next");
    expect(text(el)).toContain("Your saved household settings and targets are not changed.");
    await click(el, ".wizard-apply");
    const apply = ofType(fake, "ready_home/wizard/apply");
    expect(apply).toHaveLength(1);
    expect(apply[0]).toMatchObject({
      config_entry_id: "home1",
      answers: { counts: { adults: 2, children: 1, babies_toddlers: 0, seniors: 1 }, duration_hours: 336 },
      ignored: { water_food: ["food_ready_to_eat"] },
    });
    expect(ofType(fake, "ready_home/wizard/complete")).toEqual([]);
    expect(wizardOf(el)).toBeNull();
    expect(el.shadowRoot!.textContent).toContain("Added 3, skipped 1.");
    expect(
      fake.sent.filter((m) => typeof m.type === "string" && /set_options|update_settings|settings\/save/.test(m.type)),
    ).toEqual([]);
    expect(fake.hass.callService).not.toHaveBeenCalled();
  });

  it("restores an ignored item so it is suggested again", async () => {
    const { fake, el } = await openRerun();
    for (let i = 0; i < 3; i++) await click(el, ".wizard-next");
    await click(el, ".ignored-toggle");
    await click(el, '[data-row="water_food/can_opener"] .row-restore');
    expect(rootOf(el).querySelector('[data-row="water_food/can_opener"] .row-check')).not.toBeNull();
    await click(el, ".wizard-next");
    await click(el, ".wizard-apply");
    expect((ofType(fake, "ready_home/wizard/apply")[0] as { selected: Record<string, string[]> }).selected.water_food).toContain(
      "can_opener",
    );
  });

  it("Cancel closes without calling the backend, a backdrop click keeps the answers", async () => {
    const { fake, el } = await openRerun();
    const modal = rootOf(el).querySelector("hpu-modal")!;
    const evt = new CustomEvent("hpu-close", { detail: { reason: "backdrop" }, bubbles: true, cancelable: true });
    modal.dispatchEvent(evt);
    expect(evt.defaultPrevented).toBe(true);
    expect(wizardOf(el)).not.toBeNull();
    await click(el, ".wizard-cancel");
    expect(wizardOf(el)).toBeNull();
    expect(ofType(fake, "ready_home/wizard/apply")).toEqual([]);
  });

  it("is closed by a household switch and starts fresh next time", async () => {
    const fake = createFake({ households: [HOME, CABIN], settings: SAVED as never });
    const el = await mountWith(fake.hass);
    (el as unknown as { _openWizard(): void })._openWizard();
    await settle(el);
    await wizardOf(el)!.updateComplete;
    await typeInto(el, "count_adults", "9");
    pickHousehold(el, "cabin1");
    await settle(el);
    expect(wizardOf(el)).toBeNull();
    (el as unknown as { _openWizard(): void })._openWizard();
    await settle(el);
    await wizardOf(el)!.updateComplete;
    expect((rootOf(el).querySelector('hpu-input[name="count_adults"]') as HTMLElement & { value: string }).value).toBe("2");
  });

  it("is not offered to a non-admin", async () => {
    const fake = createFake({ households: [HOME] });
    (fake.hass as unknown as { user: unknown }).user = { id: "u", is_admin: false };
    const el = await mountWith(fake.hass);
    (el as unknown as { _openWizard(): void })._openWizard();
    await settle(el);
    expect(wizardOf(el)).toBeNull();
  });
});

describe("the wizard in the panel header actions", () => {
  it("Add from template opens the wizard", async () => {
    const fake = createFake({ households: [HOME] });
    const el = await mountWith(fake.hass);
    const buttons = Array.from(el.shadowRoot!.querySelectorAll("hpu-button"));
    const add = buttons.find((b) => b.textContent!.trim() === "Add from template");
    expect(add).toBeDefined();
    press(add);
    await settle(el);
    await wizardOf(el)!.updateComplete;
    expect(wizardOf(el)).not.toBeNull();
    expect(PREVIEW.templates.length).toBeGreaterThan(0);
  });
});
