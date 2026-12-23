import { afterEach, describe, expect, it } from "vitest";
import type { SettingsDto } from "./api";
import "./panel";
import type { HomeAssistant } from "./types";
import { INTEGRATION_PATH } from "./views/settings_help";

const SETTINGS = {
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
  country: "NL",
} as SettingsDto;

type PanelEl = HTMLElement & { hass: HomeAssistant; updateComplete: Promise<boolean> };

async function mount(language: string, admin: boolean): Promise<PanelEl> {
  const hass = {
    states: {},
    language,
    user: { is_admin: admin },
    callService: async () => undefined,
    connection: {
      sendMessagePromise: async () => SETTINGS as never,
      subscribeMessage: async (cb: (snap: unknown) => void) => {
        cb({
          items: [],
          assessment: { pet_food_target: 500 },
          settings: SETTINGS,
          buckets: { expired: [], within_urgent: [], within_expiring: [], low_stock: [] },
          completeness: { overall_percent: 50, categories: {} },
        });
        return () => undefined;
      },
    },
    localize: (key: string) => key,
  } as unknown as HomeAssistant;
  const el = document.createElement("ready-home-panel") as PanelEl;
  el.hass = hass;
  document.body.appendChild(el);
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  return el;
}

async function open(el: PanelEl, stat: string): Promise<Element> {
  const card = el.shadowRoot!.querySelector(`[data-stat="${stat}"]`)!;
  card.dispatchEvent(new CustomEvent("hpu-activate", { bubbles: true, composed: true }));
  await el.updateComplete;
  return el.shadowRoot!.querySelector("hpu-modal")!;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("settings help in the stat dialogs", () => {
  it.each([
    ["water", "Readiness targets", "Pets"],
    ["food", "Readiness targets", "calories"],
    ["pet_food", "Pets", "grams"],
    ["readiness", "Duration", "Duration"],
    ["completeness", "Locations and categories", "Edit"],
  ])("explains where to edit the %s settings, with a link for admins", async (stat, a, b) => {
    const el = await mount("en", true);
    const modal = await open(el, stat);
    const help = modal.querySelector(".settings-help")!;
    expect(help.textContent).toContain(a);
    expect(help.textContent).toContain(b);
    expect(help.querySelector("a")?.getAttribute("href")).toBe(INTEGRATION_PATH);
  });

  it("shows the household country, localized", async () => {
    const en = await mount("en", true);
    const helpEn = (await open(en, "water")).querySelector(".settings-help-country")!;
    expect(helpEn.textContent).toContain("Netherlands");
    expect(helpEn.textContent).toContain("Configure → Household");
    document.body.innerHTML = "";
    const nl = await mount("nl", true);
    const helpNl = (await open(nl, "water")).querySelector(".settings-help-country")!;
    expect(helpNl.textContent).toContain("Nederland");
    expect(helpNl.textContent).toContain("Configureren → Huishouden");
  });

  it("shows no link to read-only users, but says an administrator is needed", async () => {
    const el = await mount("en", false);
    const help = (await open(el, "water")).querySelector(".settings-help")!;
    expect(help.querySelector("a")).toBeNull();
    expect(help.textContent).toContain("administrator");
  });

  it("is translated to Dutch", async () => {
    const el = await mount("nl", true);
    const help = (await open(el, "food")).querySelector(".settings-help")!;
    expect(help.textContent).toContain("Paraatheidsdoelen");
    expect(help.querySelector("a")?.textContent).toContain("Ready Home-integratie");
  });
});
