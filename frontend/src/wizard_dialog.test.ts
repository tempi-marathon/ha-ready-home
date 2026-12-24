import { afterEach, describe, expect, it } from "vitest";
import "./panel";
import {
  CABIN,
  HOME,
  PREVIEW,
  createFake,
  unverifiedPreview,
  mountWith,
  pickHousehold,
  settle,
  switcherOf,
  type PanelEl,
  showView,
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
  const radio = rootOf(el).querySelector(`.duration-choice input[value="${value}"]`) as HTMLInputElement;
  expect(radio, value).not.toBeNull();
  radio.checked = true;
  radio.dispatchEvent(new Event("change", { bubbles: true }));
  await flush(el);
}

const checkedDuration = (el: PanelEl) =>
  (rootOf(el).querySelector(".duration-choice input:checked") as HTMLInputElement | null)?.value;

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

  it("offers four presets in hours and days and a custom number of days from 1 to 365", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-continue");
    await click(el, ".wizard-next");
    const radios = Array.from(rootOf(el).querySelectorAll<HTMLInputElement>(".duration-choice input"));
    expect(radios.map((r) => r.value)).toEqual(["72", "168", "336", "720", "custom"]);
    expect(checkedDuration(el)).toBe("72");
    expect(
      Array.from(rootOf(el).querySelectorAll(".duration-choice .radio-label")).map((l) => l.textContent),
    ).toEqual(["72 hours (3 days)", "1 week (168 hours)", "2 weeks (336 hours)", "1 month (720 hours)", "Custom"]);
    // The question is asked once: the step title.
    expect(text(el).split("How long do you want to be prepared for?")).toHaveLength(2);
    // Badge and note sit under the 72 hour option only.
    const options = Array.from(rootOf(el).querySelectorAll(".duration-option"));
    expect(options[0]!.querySelector("hpu-badge")!.textContent).toContain("Official minimum");
    expect(options[0]!.textContent).toContain("Minimum recommended by the EU.");
    for (const other of options.slice(1)) {
      expect(other.querySelector("hpu-badge")).toBeNull();
      expect(other.querySelector(".option-note")).toBeNull();
    }
    await chooseDuration(el, "custom");
    // The label and hint do not advertise the maximum; only the error does.
    const field = rootOf(el).querySelector('hpu-input[name="custom_duration"]')!;
    expect(field.getAttribute("label")).toBe("Number of days");
    expect(field.getAttribute("hint") ?? "").not.toContain("365");
    expect(rootOf(el).querySelector(".custom-hours")).toBeNull();
    for (const bad of ["0", "366", "", "2.5", "x"]) {
      await typeInto(el, "custom_duration", bad);
      await click(el, ".wizard-next");
      expect(text(el)).toContain("Choose a number of days between 1 and 365.");
      expect(rootOf(el).querySelector(".custom-hours")).toBeNull();
    }
    await typeInto(el, "custom_duration", "2");
    expect(rootOf(el).querySelector(".custom-hours")!.textContent).toContain("= 48 hours");
    await typeInto(el, "custom_duration", "1");
    await click(el, ".wizard-next");
    expect(text(el)).toContain("Step 3 of 5");
  });

  it("shows no badge and neutral wording for a country whose guidance is not verified", async () => {
    const fake = createFake({ households: [PENDING], wizard: { preview: unverifiedPreview() } });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-continue");
    await click(el, ".wizard-next");
    const first = rootOf(el).querySelector(".duration-option")!;
    expect(first.querySelector("hpu-badge")).toBeNull();
    expect(first.textContent).toContain("A common minimum is 72 hours.");
    expect(text(el)).not.toContain("Official");
    expect(text(el)).not.toContain("Dutch government");
    await click(el, ".wizard-next");
    await click(el, ".wizard-next");
    expect(rootOf(el).querySelector("hpu-badge")).toBeNull();
    expect(text(el)).not.toContain("Official minimum");
  });

  it("sends a custom number of days as hours", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-continue");
    await click(el, ".wizard-next");
    await chooseDuration(el, "custom");
    await typeInto(el, "custom_duration", "365");
    await click(el, ".wizard-next");
    await click(el, ".wizard-next");
    const previews = ofType(fake, "ready_home/wizard/preview") as { answers: { duration_hours: number } }[];
    expect(previews[previews.length - 1]!.answers.duration_hours).toBe(8760);
    await click(el, ".wizard-next");
    expect(text(el)).toContain("2 people, 365 days.");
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
      rootOf(el).querySelector(`[data-row="${id}"] hpu-badge`)?.textContent?.trim() ?? null;
    // Only rows with an official quantity carry the badge; nothing says "Our suggestion".
    expect(badge("water_food/drinking_water")).toBe("Official minimum");
    expect(badge("water_food/food_ready_to_eat")).toBeNull();
    expect(badge("go_bag/emergency_cash")).toBe("Official minimum");
    expect(text(el)).not.toContain("Our suggestion");
    // Sources and notes live in a collapsed detail with a real toggle button.
    const water = rootOf(el).querySelector('[data-row="water_food/drinking_water"]')!;
    const toggle = water.querySelector<HTMLButtonElement>("button.detail-toggle")!;
    const detail = water.querySelector<HTMLElement>(".row-detail")!;
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(detail.hidden).toBe(true);
    expect(toggle.getAttribute("aria-controls")).toBe(detail.id);
    toggle.click();
    await flush(el);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(detail.hidden).toBe(false);
    expect(detail.textContent).toContain("Includes cooking and hygiene.");
    expect(detail.textContent).toContain("Listed by:");
    expect(detail.textContent).toContain("Rijksoverheid");
    expect(detail.textContent).toContain("Minimum recommended by the EU.");
    const food = rootOf(el).querySelector('[data-row="water_food/food_ready_to_eat"] .row-detail')!;
    expect(food.textContent).toContain("Our addition, not on public lists.");
    expect(food.textContent).toContain("Quantity is an estimate. You can change it after setup by editing the item in your inventory.");
    expect(rootOf(el).querySelector('[data-row="water_food/food_ready_to_eat"] .row-qty')!.textContent).toBe(
      "17 packs",
    );
    expect(rootOf(el).querySelector('[data-row="go_bag/emergency_cash"] .row-qty')!.textContent).toBe(
      "EUR 170",
    );
    expect(rootOf(el).querySelector('[data-row="go_bag/spare_keys"]')).toBeNull();
    expect(text(el)).toContain("Left out because you already have them: 1.");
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
      "Officieel minimum",
    );
    expect(rootOf(el).querySelector('[data-row="water_food/food_ready_to_eat"] .row-qty')!.textContent).toBe(
      "17 pakken",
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
    expect(checkedDuration(el)).toBe("336");
  });

  it("shows no household name above the stepper or the questions on any step", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    for (let i = 0; i < 2; i++) {
      expect(rootOf(el).querySelector(".household-label")).toBeNull();
      expect(rootOf(el).querySelector(".wizard-inline")!.firstElementChild!.textContent).not.toBe("Home");
      if (i === 0) await click(el, ".wizard-continue");
    }
    expect(rootOf(el).querySelector(".wizard-inline")!.getAttribute("aria-label")).toBe("Set up your household");
  });

  it("has no big heading, no household name label, and no filler lines", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    const root = rootOf(el);
    expect(root.querySelector("hpu-section")).toBeNull();
    expect(root.querySelector("h1, h2")).toBeNull();
    expect(root.querySelector(".household-label")).toBeNull();
    // No visible household name anywhere, on any step; only the accessible name remains.
    const visible = Array.from(root.querySelectorAll(".wizard-inline > *")).map((n) => n.textContent?.trim());
    expect(visible).not.toContain("Home");
    expect(root.querySelector(".wizard-inline")!.getAttribute("aria-label")).toBe("Set up your household");
    expect(text(el)).not.toContain("Set up your household");
    // The skip explanation is a small muted line after the buttons.
    const note = root.querySelector(".skip-hint")!;
    expect(note.textContent).toContain("The wizard will not come back.");
    expect(note.classList.contains("field-hint")).toBe(true);
    const actions = root.querySelector(".inline-actions")!;
    expect(actions.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(actions.textContent).not.toContain("will not come back");
    await click(el, ".wizard-continue");
    expect(text(el)).not.toContain("Number of people per age group.");
    expect(root.querySelector(".skip-hint")).toBeNull();
  });

  it("has no 'No pets added.' text and a destructive Remove button", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    await click(el, ".wizard-continue");
    await click(el, ".wizard-next");
    await click(el, ".wizard-next");
    expect(text(el)).not.toContain("No pets added.");
    await click(el, ".pet-add");
    expect(rootOf(el).querySelector(".pet-remove")!.getAttribute("tone")).toBe("danger");
  });

  it("writes unit plurals correctly in English and Dutch", async () => {
    const preview = JSON.parse(JSON.stringify(PREVIEW));
    const rows = preview.templates[0].items;
    rows[0].unit = "piece";
    rows[0].desired_quantity = 1;
    rows[1].unit = "piece";
    rows[1].desired_quantity = 2;
    const qtys = async (lang: string) => {
      const fake = createFake({ households: [PENDING], wizard: { preview } });
      (fake.hass as unknown as { language: string }).language = lang;
      (fake.hass as unknown as { locale: { language: string } }).locale = { language: lang };
      const el = await mountWith(fake.hass);
      await toItems(el);
      const q = (id: string) => rootOf(el).querySelector(`[data-row="${id}"] .row-qty`)!.textContent;
      const out = [q("water_food/drinking_water"), q("water_food/food_ready_to_eat")];
      el.remove();
      return out;
    };
    expect(await qtys("en")).toEqual(["1 piece", "2 pieces"]);
    expect(await qtys("nl")).toEqual(["1 stuk", "2 stuks"]);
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
    ["inventory_full", "The inventory would exceed 2000 items. Nothing was changed."],
    ["apply_failed", "Could not add the items. Nothing was changed; try again."],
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
  it("sees a short notice instead of the wizard, without a link to the settings", async () => {
    const fake = createFake({ households: [PENDING] });
    (fake.hass as unknown as { user: unknown }).user = { id: "u2", is_admin: false };
    const el = await mountWith(fake.hass);
    expect(wizardOf(el)).toBeNull();
    const notice = el.shadowRoot!.querySelector(".pending-notice")!;
    expect(notice.textContent).toContain("Ask an administrator to finish setting up this household.");
    // A non-administrator cannot open the settings page: no link, no mention of it.
    expect(notice.querySelector("a")).toBeNull();
    expect(notice.textContent).not.toMatch(/integration|settings/i);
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
    const fake = createFake({
      households: [PENDING, CABIN_PENDING],
      userData: { ready_home: { household: "home1", seen: ["home1", "cabin1"] } },
    });
    const el = await mountWith(fake.hass);
    expect(el._activeId).toBe("home1");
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
    const fake = createFake({
      households: [PENDING, CABIN_PENDING],
      userData: { ready_home: { household: "home1", seen: ["home1", "cabin1"] } },
    });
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
      userData: { ready_home: { household: "cabin1", seen: ["cabin1"] } },
    });
    const el = await mountWith(fake.hass);
    expect(el._activeId).toBe("cabin1");
    expect(wizardOf(el)).not.toBeNull();
    expect(switcherOf(el)).not.toBeNull();
    expect(fake.ofType("frontend/set_user_data")).toEqual([]);
    expect(fake.userData.ready_home).toEqual({ household: "cabin1", seen: ["cabin1"] });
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

describe("stepper and layout of the first-setup wizard", () => {
  it("marks the active step with aria-current, ticks finished steps and has a compact form", async () => {
    const fake = createFake({ households: [PENDING] });
    const el = await mountWith(fake.hass);
    // No stepper on the welcome screen.
    expect(rootOf(el).querySelector(".stepper")).toBeNull();
    await click(el, ".wizard-continue");
    await click(el, ".wizard-next");
    const root = rootOf(el);
    const steps = Array.from(root.querySelectorAll(".stepper-full > li"));
    expect(steps.map((li) => li.getAttribute("data-step"))).toEqual(["people", "duration", "pets", "items", "review"]);
    expect(steps.map((li) => li.getAttribute("aria-current"))).toEqual(["false", "step", "false", "false", "false"]);
    expect(steps.map((li) => li.className.replace("step ", ""))).toEqual(["done", "active", "todo", "todo", "todo"]);
    expect(steps[0]!.querySelector(".step-dot")!.textContent).toBe("✓");
    expect(steps[0]!.textContent).toContain("done");
    expect(steps[1]!.querySelector(".step-dot")!.textContent).toBe("2");
    expect(steps[1]!.querySelector(".step-label")!.textContent).toBe("Duration");
    expect(root.querySelector(".stepper")!.getAttribute("aria-label")).toBe("Setup progress");
    expect(root.querySelector(".stepper-compact-text")!.textContent).toBe("Step 2 of 5 · Duration");
    const bar = root.querySelector(".stepper-bar")!;
    expect(bar.getAttribute("aria-valuenow")).toBe("2");
    expect(bar.getAttribute("aria-valuemax")).toBe("5");
  });

  it("is contained in a centred column of at most 700 px, switching to the compact stepper on phones", async () => {
    const { ReadyHomeWizard } = await import("./views/wizard_dialog");
    const css = String(ReadyHomeWizard.styles);
    expect(css).toMatch(/\.wizard-inline\s*{[^}]*max-width:\s*700px/);
    expect(css).toMatch(/\.wizard-inline\s*{[^}]*margin-inline:\s*auto/);
    expect(css).toMatch(/@media \(max-width: 720px\)[^@]*\.stepper-full\s*{\s*display:\s*none/);
  });
});

describe("first open of a new household", () => {
  const BOAT: HouseholdDto = { ...CABIN, config_entry_id: "boat1", name: "Boat", setup_pending: true };

  it("lands on a new pending household the first time, then on the remembered one", async () => {
    const fake = createFake({
      households: [HOME, CABIN_PENDING],
      userData: { ready_home: { household: "home1" } },
    });
    const first = await mountWith(fake.hass);
    expect(first._activeId).toBe("cabin1");
    expect(wizardOf(first)).not.toBeNull();
    // Remembered as the active household, together with the fact that it was seen.
    expect(fake.userData.ready_home).toEqual({ household: "cabin1", seen: ["cabin1"] });
    first.remove();
    // Second open: the remembered household, no redirect, nothing written.
    const writes = fake.ofType("frontend/set_user_data").length;
    pickHouseholdOnFake(fake, "home1");
    const second = await mountWith(fake.hass);
    expect(second._activeId).toBe("home1");
    expect(fake.ofType("frontend/set_user_data").length).toBe(writes + 1); // only the switch above
  });

  it("does not redirect once the user has chosen another household", async () => {
    const fake = createFake({
      households: [HOME, CABIN_PENDING],
      userData: { ready_home: { household: "home1", seen: ["cabin1"] } },
    });
    const el = await mountWith(fake.hass);
    expect(el._activeId).toBe("home1");
    expect(fake.ofType("frontend/set_user_data")).toEqual([]);
  });

  it("picks the newest of two pending households and does not chain to the older one", async () => {
    const fake = createFake({
      households: [HOME, CABIN_PENDING, BOAT],
      userData: { ready_home: { household: "home1" } },
    });
    const el = await mountWith(fake.hass);
    expect(el._activeId).toBe("boat1");
    el.remove();
    pickHouseholdOnFake(fake, "home1");
    const again = await mountWith(fake.hass);
    expect(again._activeId).toBe("home1");
  });

  it("works for a user without any stored value, and for a non-admin", async () => {
    const fake = createFake({ households: [HOME, CABIN_PENDING] });
    (fake.hass as unknown as { user: unknown }).user = { id: "u", is_admin: false };
    const el = await mountWith(fake.hass);
    expect(el._activeId).toBe("cabin1");
    expect(el.shadowRoot!.querySelector(".pending-notice")).not.toBeNull();
  });

  it("keeps working with the old stored format and keeps an unseen household for another user", async () => {
    const mine = createFake({
      households: [HOME, CABIN_PENDING],
      userData: { ready_home: { household: "home1" } },
    });
    await mountWith(mine.hass);
    const other = createFake({ households: [HOME, CABIN_PENDING], userData: {} });
    const el = await mountWith(other.hass);
    expect(el._activeId).toBe("cabin1");
    expect(other.userData.ready_home).toEqual({ household: "cabin1", seen: ["cabin1"] });
  });

  it("prunes ids of households that no longer exist", async () => {
    const fake = createFake({
      households: [HOME, CABIN_PENDING],
      userData: { ready_home: { household: "home1", seen: ["gone1", "cabin1", "gone2"] } },
    });
    const el = await mountWith(fake.hass);
    expect(el._activeId).toBe("home1");
    expect(fake.userData.ready_home).toEqual({ household: "home1", seen: ["cabin1"] });
  });

  it("notes a household opened through the switcher so the next open does not redirect", async () => {
    const fake = createFake({
      households: [HOME, CABIN],
      userData: { ready_home: { household: "home1" } },
    });
    const el = await mountWith(fake.hass);
    fake.pushHouseholds([HOME, CABIN, { ...BOAT }]);
    await settle(el);
    pickHousehold(el, "boat1");
    await settle(el);
    expect(fake.userData.ready_home).toEqual({ household: "boat1", seen: ["boat1"] });
  });
});

function pickHouseholdOnFake(fake: ReturnType<typeof createFake>, id: string) {
  const current = fake.userData.ready_home as { seen?: string[] };
  fake.userData.ready_home = { household: id, seen: current?.seen ?? [] };
  fake.sent.push({ type: "frontend/set_user_data", key: "ready_home" });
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

describe("Add from template (item-only dialog on a household that is set up)", () => {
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

  async function openAdd(extra: Record<string, unknown> = {}) {
    const fake = createFake({ households: [HOME], settings: { ...SAVED, ...extra } as never });
    const el = await mountWith(fake.hass);
    (el as unknown as { _openWizard(): void })._openWizard();
    await settle(el);
    await wizardOf(el)!.updateComplete;
    return { fake, el };
  }

  it("opens a dialog on the suggested items, with no questions, based on the saved settings", async () => {
    const { fake, el } = await openAdd();
    const modal = rootOf(el).querySelector("hpu-modal")!;
    expect(modal.hasAttribute("fullscreen-mobile")).toBe(true);
    expect(modal.getAttribute("heading")).toBe("Add from template");
    expect(rootOf(el).querySelector(".wizard-skip")).toBeNull();
    expect(rootOf(el).querySelector(".stepper")).toBeNull();
    expect(rootOf(el).querySelector("hpu-input")).toBeNull();
    for (const asked of ["Who lives here?", "How long", "Pets"]) expect(text(el)).not.toContain(asked);
    expect(text(el)).toContain(
      "Based on your household: 2 adults, 1 child, 1 senior, 14 days, 1 pet. Change this in the settings.",
    );
    expect(text(el)).toContain("Minimum set");
    // Grouped by template with the basis badge, hint and a quantity per row.
    const row = rootOf(el).querySelector('[data-row="water_food/drinking_water"]')!;
    expect(row.querySelector("hpu-badge")!.textContent).toContain("Official minimum");
    expect(row.textContent).toContain("Includes cooking and hygiene.");
    expect(row.querySelector(".row-qty")!.textContent).toBe("12 bottle");
    // The preview was asked with the saved settings, once, without any extra step.
    const previews = ofType(fake, "ready_home/wizard/preview");
    expect(previews).toHaveLength(1);
    expect(previews[0]).toMatchObject({
      config_entry_id: "home1",
      answers: {
        counts: { adults: 2, children: 1, babies_toddlers: 0, seniors: 1 },
        duration_hours: 336,
        pets: [{ name: "Rex", type: "dog", food_grams_per_day: 200, water_liters_per_day: 0.5 }],
      },
    });
  });

  it("explains how to change an estimated quantity after adding, not after setup", async () => {
    const { el } = await openAdd();
    const detail = rootOf(el).querySelector('[data-row="water_food/food_ready_to_eat"] .row-detail')!;
    expect(detail.textContent).toContain("Quantity is an estimate. You can change it after adding by editing the item.");
    expect(detail.textContent).not.toContain("after setup");
    // Quantities stay read-only text here.
    expect(rootOf(el).querySelector('[data-row="water_food/food_ready_to_eat"] hpu-input')).toBeNull();
  });

  it("says plainly when the household has no people saved yet", async () => {
    const { el } = await openAdd({ number_of_people: null, age_categories: [] });
    expect(text(el)).toContain("No people are saved for this household yet, so 2 adults are assumed.");
  });

  it("describes a legacy headcount and an odd saved duration", async () => {
    const { fake, el } = await openAdd({ number_of_people: 3, age_categories: [], pets: [], duration_hours: 100 });
    expect(text(el)).toContain("Based on your household: 3 adults, 4.2 days. Change this in the settings.");
    expect((ofType(fake, "ready_home/wizard/preview")[0] as { answers: { duration_hours: number } }).answers.duration_hours).toBe(100);
  });

  it("applies through wizard/apply only, reports the result and never touches settings", async () => {
    const { fake, el } = await openAdd();
    await click(el, '[data-row="water_food/food_ready_to_eat"] .row-ignore');
    await click(el, ".wizard-next");
    expect(text(el)).toContain("Review");
    expect(text(el)).not.toContain("saves these answers");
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
    const { fake, el } = await openAdd();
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
    const { fake, el } = await openAdd();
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
    await click(el, '[data-row="water_food/food_ready_to_eat"] .row-ignore');
    pickHousehold(el, "cabin1");
    await settle(el);
    expect(wizardOf(el)).toBeNull();
    (el as unknown as { _openWizard(): void })._openWizard();
    await settle(el);
    await wizardOf(el)!.updateComplete;
    expect(rootOf(el).querySelector('[data-row="water_food/food_ready_to_eat"] .row-check')).not.toBeNull();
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

describe("the wizard in the Inventory actions", () => {
  it("Add from template opens the wizard", async () => {
    const fake = createFake({ households: [HOME] });
    showView("inventory");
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
