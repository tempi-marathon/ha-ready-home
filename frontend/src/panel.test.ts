import { panelStyles } from "./panel_styles";
import { PHONE_QUERY } from "./household_switcher";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SettingsDto } from "./api";
import "./panel";
import { CABIN, HOME, createFake, itemNames, mountWith, pickHousehold, settle, showView, switcherOf } from "./household_test_utils";
import { panelViewState } from "./view_state";
import type { HomeAssistant } from "./types";

const LEGACY_SETTINGS: SettingsDto = {
  number_of_people: 2,
  duration_hours: 72,
  water_liters_per_person_per_day: 3,
  calories_per_person_per_day: 2000,
  locations: [],
  categories: [],
  food_categories: ["Food"],
  water_categories: ["Water"],
  expiring_days: 30,
  urgent_days: 7,
};

const MIXED_SETTINGS: SettingsDto = {
  ...LEGACY_SETTINGS,
  number_of_people: 6,
  duration_hours: 336,
  age_categories: [
    { key: "adults", count: 2, calories_per_day: 2200, water_liters_per_day: 3 },
    { key: "children", count: 2, calories_per_day: 1800, water_liters_per_day: 3 },
    { key: "babies_toddlers", count: 1, calories_per_day: 1000, water_liters_per_day: 3 },
    { key: "seniors", count: 1, calories_per_day: 1900, water_liters_per_day: 3 },
  ],
  daily_calories: 10900,
  daily_water_liters: 18,
};

const SNAPSHOT = {
  items: [],
  assessment: {},
  buckets: { expired: [], within_urgent: [], within_expiring: [], low_stock: [] },
  completeness: {},
};

function hassFor(
  language: string,
  settings: SettingsDto,
  assessment: Record<string, unknown> = {},
): HomeAssistant {
  return {
    states: {},
    language,
    locale: { language },
    callService: async () => undefined,
    connection: {
      sendMessagePromise: async () => settings as never,
      subscribeMessage: async (cb: (snap: unknown) => void) => {
        cb({ ...SNAPSHOT, assessment, settings });
        return () => undefined;
      },
    },
    localize: (key: string) => key,
  } as unknown as HomeAssistant;
}

type PanelEl = HTMLElement & {
  hass: HomeAssistant;
  narrow: boolean;
  updateComplete: Promise<boolean>;
};

async function mountPanel(
  language: string,
  settings: SettingsDto,
  assessment: Record<string, unknown> = {},
): Promise<PanelEl> {
  const el = document.createElement("ready-home-panel") as PanelEl;
  el.hass = hassFor(language, settings, assessment);
  document.body.appendChild(el);
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  return el;
}

/** Library controls handle clicks on the native control inside their shadow root. */
const press = (el: Element | null | undefined) =>
  (
    el?.shadowRoot?.querySelector<HTMLElement>("button, input") ??
    (el as HTMLElement)
  ).click();

const clean = (s: string | undefined | null) => (s ?? "").replace(/\s+/g, " ");

/** Text of a modal: its heading (an attribute of the library element) plus its content. */
const modalText = (m: Element | null | undefined) => {
  // Library tables and lists render their rows inside their own shadow root.
  const inner = Array.from(
    m?.querySelectorAll("hpu-data-table, hpu-section, hpu-list-item") ?? [],
  ).map((el) => el.shadowRoot?.textContent ?? "");
  return clean(
    `${m?.getAttribute("heading") ?? ""} ${m?.textContent ?? ""} ${inner.join(" ")}`,
  );
};

/** Close a modal the way the user would: button, backdrop click or Escape. */
const closeModal = (
  m: Element | null | undefined,
  reason: "button" | "backdrop" | "escape",
) =>
  m?.dispatchEvent(
    new CustomEvent("hpu-close", {
      detail: { reason },
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );

/** Text shown by the stat cards: their label, value, meta and detail. */
const statsText = (root: ParentNode | null | undefined) =>
  clean(
    Array.from(root?.querySelectorAll("hpu-stat-card") ?? [])
      .flatMap((c) =>
        ["label", "value", "meta", "detail"].map((a) => c.getAttribute(a)),
      )
      .join(" "),
  );

/** Render the panel; `open` clicks the Food or Pet food card and reads its modal. */
async function renderPanel(
  language: string,
  settings: SettingsDto,
  assessment: Record<string, unknown> = {},
  open: "water" | "food" | "pet_food" = "food",
): Promise<{ household: string; stats: string }> {
  const el = await mountPanel(language, settings, assessment);
  const stats = statsText(el.shadowRoot);
  press(el.shadowRoot?.querySelector(`[data-stat="${open}"]`));
  await el.updateComplete;
  const household = modalText(el.shadowRoot?.querySelector(".household-dialog"));
  el.remove();
  return { household, stats };
}

async function render(language: string, settings: SettingsDto): Promise<string> {
  return (await renderPanel(language, settings)).household;
}

describe("ready-home panel package", () => {
  it("registers the sidebar panel custom element", () => {
    expect(customElements.get("ready-home-panel")).toBeDefined();
  });
});

describe("household breakdown", () => {
  it("renders from an old-format response without age_categories", async () => {
    const text = await render("en", LEGACY_SETTINGS);
    expect(text).toContain("Adults (18–69)");
    expect(text).toContain("4000 kcal");
    expect(text).toContain("Total for 3 days");
  });

  it("renders a mixed household in English", async () => {
    const text = await render("en", MIXED_SETTINGS);
    expect(text).toContain("Seniors (70+)");
    expect(text).toContain("10900 kcal");
    expect(text).toContain("Total for 14 days");
  });

  it("renders a mixed household in Dutch", async () => {
    const text = await render("nl", MIXED_SETTINGS);
    expect(text).toContain("Ouderen (70+)");
    expect(text).toContain("Totaal voor 14 dagen");
  });
});

const PET_SETTINGS: SettingsDto = {
  ...LEGACY_SETTINGS,
  pets: [
    { id: "a", name: "Rex", type: "dog", food_grams_per_day: 400, water_liters_per_day: 0.5 },
  ],
  pet_food_categories: ["Pet food"],
  daily_pet_food_grams: 400,
  daily_pet_water_liters: 0.5,
};

const PET_ASSESSMENT = {
  water_target: 19.5,
  water_percent: 50,
  pet_food_on_hand: 600,
  pet_food_target: 1200,
  pet_food_percent: 50,
  pet_food_supply_hours: 36,
};

describe("pets", () => {
  it("shows pets and the pet food target and readiness in English", async () => {
    const { household, stats } = await renderPanel(
      "en",
      PET_SETTINGS,
      PET_ASSESSMENT,
      "pet_food",
    );
    expect(household).toContain("Pet food needs");
    expect(household).toContain("Rex (dog)");
    expect(household).toContain("400 g");
    expect(household).toContain("Pet food for 3 days 1200 g");
    expect(stats).toContain("Pet food");
    expect(stats).toContain("600 g");
    expect(stats).toContain("50% · 1200 g");
  });

  it("shows pet strings in Dutch", async () => {
    const { household, stats } = await renderPanel(
      "nl",
      PET_SETTINGS,
      PET_ASSESSMENT,
      "pet_food",
    );
    expect(household).toContain("Huisdiervoerbehoefte");
    expect(household).toContain("Huisdiervoer voor 3 dagen");
    expect(stats).toContain("Huisdiervoer");
  });

  it("renders an old-format response without pet fields and hides pet food", async () => {
    const { household, stats } = await renderPanel("en", LEGACY_SETTINGS, {
      water_target: 18,
      water_percent: 50,
    });
    expect(household).toContain("Adults (18–69)");
    expect(household).not.toContain("Pets");
    expect(household).not.toContain("Pet food");
    expect(household).not.toContain("Rex");
    expect(stats).not.toContain("Pet food");
  });

  it("hides the pet food tile when the target is zero", async () => {
    const { stats } = await renderPanel("en", PET_SETTINGS, {
      ...PET_ASSESSMENT,
      pet_food_target: 0,
    });
    expect(stats).not.toContain("Pet food");
  });
});

describe("water needs modal", () => {
  it("lists people per category and pets with totals, in English", async () => {
    const { household } = await renderPanel(
      "en",
      { ...MIXED_SETTINGS, pets: PET_SETTINGS.pets },
      PET_ASSESSMENT,
      "water",
    );
    expect(household).toContain("Water needs");
    expect(household).toContain("Adults (18–69)");
    expect(household).toContain("Seniors (70+)");
    expect(household).toContain("Rex (dog)");
    expect(household).toContain("0.5 L");
    // 6 people at 3 L plus 0.5 L for the pet, over 14 days.
    expect(household).toContain("18.5 L");
    expect(household).toContain("Total for 14 days 259 L");
  });

  it("omits the pets table without pets and translates to Dutch", async () => {
    const en = await renderPanel("en", MIXED_SETTINGS, {}, "water");
    expect(en.household).toContain("Water needs");
    expect(en.household).not.toContain("Water per day");
    const nl = await renderPanel("nl", MIXED_SETTINGS, {}, "water");
    expect(nl.household).toContain("Waterbehoefte");
    expect(nl.household).toContain("Totaal voor 14 dagen");
  });
});

describe("pet food filter", () => {
  it("offers a pet food readiness filter in both languages", async () => {
    for (const [lang, label] of [
      ["en", "Pet food"],
      ["nl", "Huisdiervoer"],
    ] as const) {
      const el = document.createElement("ready-home-panel") as HTMLElement & {
        hass: HomeAssistant;
        updateComplete: Promise<boolean>;
      };
      el.hass = hassFor(lang, PET_SETTINGS, PET_ASSESSMENT);
      history.replaceState(null, "", "#inventory");
      document.body.appendChild(el);
      await new Promise((resolve) => setTimeout(resolve, 0));
      await el.updateComplete;
      const bar = el.shadowRoot?.querySelector("hpu-filter-bar") as
        | (HTMLElement & {
            filters: { key: string; options: { value: string; label: string }[] }[];
          })
        | null;
      const option = bar?.filters
        .find((f) => f.key === "readiness")
        ?.options.find((o) => o.value === "pet_food");
      expect(option?.label).toBe(label);
      el.remove();
    }
  });
});

const COMPLETENESS = {
  overall_percent: 50,
  categories: {
    Medical: {
      percent: 33.3,
      complete: 1,
      total: 3,
      missing: [
        { id: "p", name: "Plasters", quantity: 2, desired_quantity: 5, expired: false },
        { id: "b", name: "Bandage", quantity: 4, desired_quantity: 2, expired: true },
      ],
    },
    Tools: { percent: 100, complete: 2, total: 2, missing: [] },
  },
};

async function mountWithCompleteness(
  language: string,
  completeness: unknown = COMPLETENESS,
) {
  const hass = hassFor(language, LEGACY_SETTINGS);
  (hass.connection as unknown as {
    subscribeMessage: (cb: (s: unknown) => void) => Promise<() => void>;
  }).subscribeMessage = async (cb) => {
    cb({ ...SNAPSHOT, settings: LEGACY_SETTINGS, completeness });
    return () => undefined;
  };
  const el = document.createElement("ready-home-panel") as HTMLElement & {
    hass: HomeAssistant;
    updateComplete: Promise<boolean>;
  };
  el.hass = hass;
  document.body.appendChild(el);
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  return el;
}

describe("completeness dialog", () => {
  it("opens from the tile and lists missing items with reasons", async () => {
    const el = await mountWithCompleteness("en");
    const root = el.shadowRoot!;
    expect(root.querySelector('hpu-modal')).toBeNull();
    expect(statsText(root)).not.toContain("Essential");

    press(root.querySelector('[data-stat="completeness"]'));
    await el.updateComplete;

    const dialog = root.querySelector('hpu-modal')!;
    const text = modalText(dialog);
    expect(text).toContain("Medical");
    expect(text).toContain("1/3");
    expect(text).toContain("Plasters");
    expect(text).toContain("2 of 5");
    expect(text).toContain("Bandage");
    expect(text).toContain("expired");
    expect(text).toContain("Tools");
    expect(text).toContain("2/2");
    expect(root.querySelectorAll("hpu-list-item")).toHaveLength(2);

    closeModal(root.querySelector("hpu-modal"), "button");
    await el.updateComplete;
    expect(root.querySelector('hpu-modal')).toBeNull();
    el.remove();
  });

  it("closes on Escape and is localized in Dutch", async () => {
    const el = await mountWithCompleteness("nl");
    const root = el.shadowRoot!;
    press(root.querySelector('[data-stat="completeness"]'));
    await el.updateComplete;
    const text = modalText(root.querySelector('hpu-modal'));
    expect(text).toContain("verlopen");
    expect(text).toContain("2 van 5");

    closeModal(root.querySelector("hpu-modal"), "escape");
    await el.updateComplete;
    expect(root.querySelector('hpu-modal')).toBeNull();
    el.remove();
  });

  it("marks a complete category and shows the all-complete message", async () => {
    const allComplete = {
      overall_percent: 100,
      categories: {
        Tools: { percent: 100, complete: 2, total: 2, missing: [] },
      },
    };
    for (const [lang, message, check] of [
      ["en", "Everything is complete.", "Complete"],
      ["nl", "Alles is compleet.", "Compleet"],
    ] as const) {
      const el = await mountWithCompleteness(lang, allComplete);
      const root = el.shadowRoot!;
      press(root.querySelector('[data-stat="completeness"]'));
      await el.updateComplete;
      const dialog = root.querySelector('hpu-modal')!;
      expect(modalText(dialog)).toContain(message);
      expect(dialog.querySelector(".completeness-missing")).toBeNull();
      expect(
        dialog.querySelector(".completeness-check")?.getAttribute("aria-label"),
      ).toBe(check);
      el.remove();
    }
  });

  it("shows the check only on complete categories", async () => {
    const el = await mountWithCompleteness("en");
    const root = el.shadowRoot!;
    press(root.querySelector('[data-stat="completeness"]'));
    await el.updateComplete;
    expect(root.querySelectorAll(".completeness-check")).toHaveLength(1);
    expect(modalText(root.querySelector('hpu-modal'))).not.toContain(
      "Everything is complete.",
    );
    el.remove();
  });
});

describe("header and Inventory actions", () => {
  type HeaderPanel = HTMLElement & {
    hass: HomeAssistant;
    narrow: boolean;
    updateComplete: Promise<boolean>;
  };

  /** The panel's phone layout follows its own media query, not Home Assistant's `narrow` flag. */
  const stubPhone = (matches: boolean) =>
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: matches && query === PHONE_QUERY,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
  afterEach(() => vi.unstubAllGlobals());

  async function mount(opts: {
    narrow?: boolean;
    phone?: boolean;
    view?: "inventory" | "dashboard";
    admin?: boolean;
    todo?: string | null;
    language?: string;
    calls?: unknown[][];
  }): Promise<HeaderPanel> {
    const el = document.createElement("ready-home-panel") as HeaderPanel;
    const hass = hassFor(opts.language ?? "en", {
      ...LEGACY_SETTINGS,
      todo_entity_id: opts.todo ?? null,
    });
    (hass as unknown as { user: unknown }).user = {
      is_admin: opts.admin ?? true,
    };
    hass.callService = (async (...args: unknown[]) => {
      opts.calls?.push(args);
      return undefined;
    }) as never;
    el.hass = hass;
    el.narrow = opts.narrow ?? opts.phone ?? false;
    stubPhone(opts.phone ?? false);
    history.replaceState(null, "", `#${opts.view ?? "inventory"}`);
    document.body.appendChild(el);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    return el;
  }

  const actions = (el: HeaderPanel) =>
    Array.from(
      el.shadowRoot?.querySelectorAll(".inventory-actions hpu-button") ?? [],
    ).map((b) => b.textContent?.trim());
  const trigger = (el: HeaderPanel) =>
    el.shadowRoot?.querySelector<HTMLElement>(".more-btn") ?? null;
  const menuLabels = (el: HeaderPanel) =>
    Array.from(el.shadowRoot?.querySelectorAll('[role="menuitem"]') ?? []).map(
      (b) => b.textContent?.trim(),
    );
  async function openMenu(el: HeaderPanel) {
    press(trigger(el));
    await el.updateComplete;
  }

  it("keeps the logo's proportions on narrow headers", () => {
    const css = String(panelStyles.cssText).replace(/\s+/g, " ");
    const rule = css.match(/\.brand-logo \{([^}]*)\}/)?.[1] ?? "";
    // Fixed height, automatic width, never wider than the header, no stretching.
    expect(rule).toContain("height: 40px");
    expect(rule).toContain("width: auto");
    expect(rule).toContain("max-width: 100%");
    expect(rule).toContain("object-fit: contain");
  });

  it("uses the library page: logo in the brand slot, menu button on narrow screens", async () => {
    const wide = await mount({ narrow: false });
    const widePage = wide.shadowRoot!.querySelector("hpu-page")!;
    expect(widePage.hasAttribute("narrow")).toBe(false);
    expect(widePage.getAttribute("width")).toBe("full");
    const logo = widePage.querySelector('img[slot="brand"]');
    expect(logo?.getAttribute("alt")).toBe("Ready Home");
    wide.remove();

    const narrow = await mount({ phone: true });
    const page = narrow.shadowRoot!.querySelector("hpu-page")!;
    expect(page.hasAttribute("narrow")).toBe(true);
    await (page as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    const toggled = vi.fn();
    narrow.addEventListener("hass-toggle-menu", toggled);
    page.shadowRoot!.querySelector("hpu-icon-button")!.dispatchEvent(
      new CustomEvent("hpu-click"),
    );
    expect(toggled).toHaveBeenCalledTimes(1);
    narrow.remove();
  });

  it("shows all three buttons next to the filters and no menu on desktop", async () => {
    const el = await mount({ phone: false });
    expect(el.shadowRoot?.querySelector(".toolbar-row .inventory-actions")).not.toBeNull();
    // Add item is the filled primary one, last.
    const buttons = Array.from(el.shadowRoot!.querySelectorAll(".inventory-actions hpu-button"));
    expect(buttons.map((b) => b.getAttribute("variant"))).toEqual(["outlined", "outlined", "filled"]);
    expect(actions(el)).toEqual(["Scan", "Add from template", "Add item"]);
    expect(trigger(el)).toBeNull();
    el.remove();
  });

  it("shows Add item (filled) plus a More actions trigger on a slim row above the list on a phone", async () => {
    const el = await mount({ phone: true });
    expect(actions(el)).toEqual(["Add item"]);
    expect(el.shadowRoot?.querySelector(".inventory-actions")?.classList.contains("phone")).toBe(true);
    expect(el.shadowRoot?.querySelector(".toolbar-row .inventory-actions")).toBeNull();
    const t = trigger(el);
    expect(t?.getAttribute("label")).toBe("More actions");
    expect(t?.getAttribute("haspopup")).toBe("menu");
    expect(t?.getAttribute("expanded")).toBe("false");
    expect(el.shadowRoot?.querySelector('[role="menu"]')).toBeNull();
    el.remove();
  });

  it("shows no Inventory actions on the Dashboard, and none in the header", async () => {
    for (const phone of [true, false]) {
      const el = await mount({ phone, view: "dashboard" });
      expect(el.shadowRoot?.querySelector(".inventory-actions")).toBeNull();
      expect(el.shadowRoot?.querySelector(".header-end hpu-button")).toBeNull();
      expect(el.shadowRoot?.querySelector('[slot="toolbar"] .more-btn')).toBeNull();
      el.remove();
    }
  });

  it("shows no actions to users who cannot change inventory", async () => {
    for (const phone of [true, false]) {
      const el = await mount({ phone, admin: false });
      expect(actions(el)).toEqual([]);
      expect(trigger(el)).toBeNull();
      el.remove();
    }
  });

  it("lists Scan and Add from template in the menu, plus Push restock when configured", async () => {
    const el = await mount({ phone: true });
    await openMenu(el);
    expect(trigger(el)?.getAttribute("expanded")).toBe("true");
    expect(menuLabels(el)).toEqual(["Scan", "Add from template"]);
    el.remove();
    const withList = await mount({ phone: true, todo: "todo.restock" });
    await openMenu(withList);
    expect(menuLabels(withList)).toEqual([
      "Scan",
      "Add from template",
      "Push restock list",
    ]);
    withList.remove();
  });

  it("translates the menu", async () => {
    const el = await mount({ phone: true, language: "nl" });
    expect(trigger(el)?.getAttribute("label")).toBe("Meer acties");
    await openMenu(el);
    expect(menuLabels(el)).toEqual(["Scannen", "Uit sjabloon"]);
    el.remove();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const el = await mount({ phone: true });
    await openMenu(el);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('[role="menu"]')).toBeNull();
    expect(el.shadowRoot?.activeElement).toBe(trigger(el));
    el.remove();
  });

  it("closes on an outside click", async () => {
    const el = await mount({ phone: true });
    await openMenu(el);
    document.body.click();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('[role="menu"]')).toBeNull();
    el.remove();
  });

  it("closes after choosing an entry and runs it", async () => {
    const calls: unknown[][] = [];
    const el = await mount({ phone: true, todo: "todo.restock", calls });
    await openMenu(el);
    const push = Array.from(
      el.shadowRoot?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [],
    ).find((b) => b.textContent?.trim() === "Push restock list");
    push?.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('[role="menu"]')).toBeNull();
    expect(calls.some((c) => c[1] === "push_restock_list")).toBe(true);
    expect(el.shadowRoot?.activeElement).toBe(trigger(el));
    el.remove();
  });

  it("moves between entries with the arrow keys", async () => {
    const el = await mount({ phone: true });
    await openMenu(el);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const items = () =>
      Array.from(
        el.shadowRoot?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [],
      );
    expect(el.shadowRoot?.activeElement).toBe(items()[0]);
    items()[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
    expect(el.shadowRoot?.activeElement).toBe(items()[1]);
    items()[1].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }),
    );
    expect(el.shadowRoot?.activeElement).toBe(items()[0]);
    el.remove();
  });
});

describe("household modals", () => {
  const modal = (el: PanelEl) =>
    el.shadowRoot?.querySelector<HTMLElement>(".household-dialog") ?? null;
  const card = (el: PanelEl, which: "food" | "pet_food") =>
    el.shadowRoot?.querySelector<HTMLElement>(`[data-stat="${which}"]`) ?? null;

  it("no longer shows the household block on the main page", async () => {
    const el = await mountPanel("en", PET_SETTINGS, PET_ASSESSMENT);
    expect(el.shadowRoot?.querySelector(".household")).toBeNull();
    expect(modal(el)).toBeNull();
    el.remove();
  });

  it("makes the Food and Pet food cards buttons that open a dialog", async () => {
    const el = await mountPanel("en", PET_SETTINGS, PET_ASSESSMENT);
    for (const which of ["food", "pet_food"] as const) {
      const c = card(el, which);
      expect(c?.tagName).toBe("HPU-STAT-CARD");
      expect(c?.getAttribute("haspopup")).toBe("dialog");
    }
    el.remove();
  });

  it("lists only the age groups that have people, and says where to set them when none do", async () => {
    const el = await mountPanel("en", { ...MIXED_SETTINGS, age_categories: MIXED_SETTINGS.age_categories!.map((c) => ({ ...c, count: c.key === "adults" ? 2 : 0 })) }, PET_ASSESSMENT);
    for (const which of ["food", "water"] as const) {
      press(el.shadowRoot?.querySelector(`[data-stat="${which}"]`));
      await el.updateComplete;
      const text = modalText(modal(el));
      expect(text).toContain("Adults (18–69)");
      for (const gone of ["Children (4–17)", "Babies and toddlers", "Seniors"]) expect(text).not.toContain(gone);
      closeModal(modal(el), "button");
      await el.updateComplete;
    }
    const empty = await mountPanel("en", { ...MIXED_SETTINGS, age_categories: MIXED_SETTINGS.age_categories!.map((c) => ({ ...c, count: 0 })) }, PET_ASSESSMENT);
    press(empty.shadowRoot?.querySelector('[data-stat="food"]'));
    await empty.updateComplete;
    const hint = modalText(modal(empty));
    expect(hint).toContain("No people are filled in yet.");
    expect(hint).toContain("Configure → Readiness targets"); // from the settings note under the hint
    expect(hint).not.toContain("Adults (18–69)");
    el.remove();
    empty.remove();
  });

  it("opens the food breakdown from the Food card, without pets or water", async () => {
    const el = await mountPanel("en", PET_SETTINGS, PET_ASSESSMENT);
    press(card(el, "food"));
    await el.updateComplete;
    const text = modalText(modal(el));
    expect(modal(el)?.tagName).toBe("HPU-MODAL");
    expect(modal(el)?.hasAttribute("open")).toBe(true);
    expect(text).toContain("Food needs");
    expect(text).toContain("Adults (18–69)");
    expect(text).toContain("2000 kcal");
    expect(text).toContain("4000 kcal");
    expect(text).toContain("Total for 3 days");
    expect(text).toContain("12000 kcal");
    expect(text).not.toContain("Rex");
    expect(text).not.toContain("Pet food");
    el.remove();
  });

  it("opens the pet breakdown from the Pet food card", async () => {
    const el = await mountPanel("en", PET_SETTINGS, PET_ASSESSMENT);
    press(card(el, "pet_food"));
    await el.updateComplete;
    const text = modalText(modal(el));
    expect(text).toContain("Pet food needs");
    expect(text).toContain("Rex (dog)");
    expect(text).toContain("400 g");
    expect(text).toContain("Pet food for 3 days 1200 g");
    expect(text).not.toContain("Adults");
    expect(text).not.toContain("kcal");
    el.remove();
  });

  it("closes with the close button, an outside click and Escape, returning focus to the card", async () => {
    const el = await mountPanel("en", PET_SETTINGS, PET_ASSESSMENT);
    const closers: Array<() => void> = (
      ["button", "backdrop", "escape"] as const
    ).map((reason) => () => closeModal(modal(el), reason));
    for (const close of closers) {
      press(card(el, "food"));
      await el.updateComplete;
      expect(modal(el)).not.toBeNull();
      close();
      await el.updateComplete;
      await el.updateComplete;
      expect(modal(el)).toBeNull();
      expect(el.shadowRoot?.activeElement).toBe(card(el, "food"));
    }
    el.remove();
  });

  it("shows a short note when no household is configured", async () => {
    const el = await mountPanel("en", {
      ...LEGACY_SETTINGS,
      number_of_people: null,
    });
    press(card(el, "food"));
    await el.updateComplete;
    expect(modalText(modal(el))).toContain("No people are filled in yet.");
    el.remove();
  });

  it("translates the modals", async () => {
    const el = await mountPanel("nl", PET_SETTINGS, PET_ASSESSMENT);
    press(card(el, "food"));
    await el.updateComplete;
    expect(modalText(modal(el))).toContain("Voedselbehoefte");
    el.remove();
  });
});

describe("readiness and completeness explanations", () => {
  const text = (el: HTMLElement, selector: string) =>
    modalText(el.shadowRoot?.querySelector(selector));

  it("opens a Readiness explanation from the Readiness card", async () => {
    const el = await mountWithCompleteness("en");
    const card = el.shadowRoot?.querySelector<HTMLElement>('[data-stat="readiness"]');
    expect(card?.tagName).toBe("HPU-STAT-CARD");
    expect(card?.getAttribute("haspopup")).toBe("dialog");
    press(card);
    await el.updateComplete;
    const body = text(el, ".explain-dialog");
    expect(body).toContain("water, food and pet food");
    expect(body).toContain("Completeness");
    expect(body).toContain("Example");
    el.remove();
  });

  it("starts focus on a silent anchor, never on the integration link, in the explain dialogs", async () => {
    const el = await mountWithCompleteness("en");
    for (const which of ["readiness", "completeness"]) {
      press(el.shadowRoot?.querySelector(`[data-stat="${which}"]`));
      await el.updateComplete;
      const dialog = el.shadowRoot!.querySelector(`.${which === "readiness" ? "explain" : "completeness"}-dialog`)!;
      // The library modal focuses `[autofocus]` first; the first one must not be the link.
      const first = dialog.querySelector("[autofocus]")!;
      expect(first.classList.contains("modal-focus")).toBe(true);
      expect(first.getAttribute("tabindex")).toBe("-1");
      expect(dialog.querySelector("a[autofocus]")).toBeNull();
      closeModal(dialog, "button");
      await el.updateComplete;
    }
    el.remove();
  });

  it("closes the Readiness explanation with Escape and returns focus to the card", async () => {
    const el = await mountWithCompleteness("en");
    const card = () =>
      el.shadowRoot?.querySelector<HTMLElement>('[data-stat="readiness"]');
    press(card());
    await el.updateComplete;
    closeModal(el.shadowRoot?.querySelector(".explain-dialog"), "escape");
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector(".explain-dialog")).toBeNull();
    expect(el.shadowRoot?.activeElement).toBe(card());
    el.remove();
  });

  it("starts the Completeness dialog with what it measures and leaves out", async () => {
    const el = await mountWithCompleteness("en");
    press(el.shadowRoot?.querySelector('[data-stat="completeness"]'));
    await el.updateComplete;
    const body = text(el, ".completeness-dialog");
    expect(body).toContain("checklist items");
    expect(body).toContain("Readiness");
    expect(body.indexOf("checklist items")).toBeLessThan(body.indexOf("Medical"));
    el.remove();
  });

  it("shows the explanations in Dutch", async () => {
    const el = await mountWithCompleteness("nl");
    press(el.shadowRoot?.querySelector('[data-stat="readiness"]'));
    await el.updateComplete;
    expect(text(el, ".explain-dialog")).toContain("Voorbeeld");
    expect(text(el, ".explain-dialog")).toContain("Compleetheid");
    el.remove();
  });
});

describe("one household (nothing changes for existing installs)", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    localStorage.clear();
  });

  it("shows no switcher and sends the household id", async () => {
    const fake = createFake({ households: [HOME] });
    const el = await mountWith(fake.hass);
    expect(switcherOf(el)).toBeNull();
    expect(el.shadowRoot!.querySelector(".household-switcher")).toBeNull();
    expect(itemNames(el)).toEqual(["Item of home1"]);
    expect(fake.ofType("ready_home/settings")).toEqual([
      { type: "ready_home/settings", config_entry_id: "home1" },
    ]);
    expect(fake.ofType("frontend/set_user_data")).toEqual([]);
    el.remove();
  });

  it("keeps the filters and sort the user had before households existed", async () => {
    panelViewState.save("default", {
      search: "rice",
      filterStatus: ["expired"],
      filterLocation: "Pantry",
      filterCategory: "",
      filterReadiness: "food",
      sort: "expiry",
    });
    const fake = createFake({ households: [HOME] });
    showView("inventory");
    const el = await mountWith(fake.hass);
    const bar = el.shadowRoot!.querySelector("hpu-filter-bar") as unknown as { value: unknown };
    expect(bar.value).toEqual({
      search: "rice",
      filters: { status: ["expired"], location: "Pantry", readiness: "food" },
    });
    expect((el.shadowRoot!.querySelector(".sort") as unknown as { value: string }).value).toBe("expiry");
    el.remove();
  });

  it("works like before on a backend without the households commands", async () => {
    const fake = createFake({ households: [HOME] });
    const send = fake.hass.connection.sendMessagePromise;
    fake.hass.connection.sendMessagePromise = (async (msg: Record<string, unknown>) => {
      if (msg.type === "ready_home/households/list") throw new Error("unknown command");
      return send(msg);
    }) as never;
    const el = await mountWith(fake.hass);
    expect(switcherOf(el)).toBeNull();
    expect(fake.ofType("ready_home/settings")).toEqual([{ type: "ready_home/settings" }]);
    el.remove();
  });
});

describe("removing the active household", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    localStorage.clear();
  });

  it("falls back to the default household without an error and without saving a choice", async () => {
    const fake = createFake({ households: [HOME, CABIN] });
    const el = await mountWith(fake.hass);
    pickHousehold(el, "cabin1");
    await settle(el);
    expect(fake.ofType("frontend/set_user_data")).toHaveLength(1);
    fake.pushHouseholds([HOME]);
    await settle(el);
    expect(itemNames(el)).toEqual(["Item of home1"]);
    expect(el.shadowRoot!.querySelector(".error")).toBeNull();
    expect(fake.ofType("frontend/set_user_data")).toHaveLength(1);
    el.remove();
  });
});

describe("switcher on a phone and in dark mode", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("is shown in the narrow layout and with the dark theme", async () => {
    const fake = createFake({ households: [HOME, CABIN] });
    (fake.hass as unknown as { themes: unknown }).themes = { darkMode: true };
    const el = document.createElement("ready-home-panel") as HTMLElement & {
      hass: HomeAssistant;
      narrow: boolean;
      updateComplete: Promise<boolean>;
    };
    el.narrow = true;
    el.hass = fake.hass;
    document.body.appendChild(el);
    await settle(el);
    expect(switcherOf(el)).not.toBeNull();
    expect(el.dataset.theme).toBe("dark");
    // The select takes the full width on a phone.
    expect(panelStyles.cssText).toMatch(/max-width: 720px[\s\S]*\.household-select\s*\{\s*flex: 1 1 100%/);
    el.remove();
  });
});
