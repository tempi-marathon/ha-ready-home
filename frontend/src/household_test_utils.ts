/** Test helpers: a fake Home Assistant connection with several households. */

import { vi } from "vitest";
import type { HouseholdDto, SettingsDto, Snapshot } from "./api";
import type { HomeAssistant } from "./types";

export const HOME: HouseholdDto = {
  config_entry_id: "home1",
  name: "Home",
  country: "NL",
  setup_pending: false,
  loaded: true,
};
export const CABIN: HouseholdDto = {
  config_entry_id: "cabin1",
  name: "Cabin",
  country: "DE",
  setup_pending: false,
  loaded: true,
};

export function settingsFor(id: string): SettingsDto {
  return {
    number_of_people: 2,
    duration_hours: 72,
    water_liters_per_person_per_day: 3,
    calories_per_person_per_day: 2000,
    locations: ["Pantry", "Shed"],
    categories: [],
    food_categories: ["Food"],
    water_categories: ["Water"],
    expiring_days: 30,
    urgent_days: 7,
    config_entry_id: id,
  } as SettingsDto;
}

export function snapshotFor(id: string, name = `Item of ${id}`): Snapshot {
  return {
    items: [
      {
        id: `${id}-1`,
        name,
        quantity: 1,
        desired_quantity: 2,
        unit: "piece",
        location: "Pantry",
        category: "Food",
        priority: "important",
        expiry_date: null,
      },
    ],
    assessment: {},
    buckets: { expired: [], within_urgent: [], within_expiring: [], low_stock: [] },
    completeness: { overall_percent: null, categories: {} },
    settings: settingsFor(id),
  };
}

export interface FakeOptions {
  households: HouseholdDto[];
  /** Server-side per-user data (key to value); shared between devices of one user. */
  userData?: Record<string, unknown>;
  failGetUserData?: boolean;
  failSetUserData?: boolean;
  /** Households whose data requests fail with this message. */
  failData?: Record<string, string>;
  /** The first N households/subscribe calls fail. */
  failHouseholdSubscribes?: number;
}

type Sub = { message: Record<string, unknown>; cb: (m: unknown) => void; closed: boolean };

export function createFake(opts: FakeOptions) {
  const sent: Record<string, unknown>[] = [];
  const subs: Sub[] = [];
  const userData = opts.userData ?? {};
  let households = [...opts.households];
  let failSubscribes = opts.failHouseholdSubscribes ?? 0;
  const readyListeners = new Set<() => void>();

  const hass = {
    states: {},
    language: "en",
    locale: { language: "en" },
    user: { id: "user1", is_admin: true },
    callService: vi.fn(async () => undefined),
    localize: (key: string) => key,
    connection: {
      addEventListener: (type: string, cb: () => void) => {
        if (type === "ready") readyListeners.add(cb);
      },
      removeEventListener: (type: string, cb: () => void) => {
        if (type === "ready") readyListeners.delete(cb);
      },
      sendMessagePromise: async (msg: Record<string, unknown>) => {
        sent.push(msg);
        const entry = msg.config_entry_id as string | undefined;
        if (entry && opts.failData?.[entry]) throw new Error(opts.failData[entry]);
        switch (msg.type) {
          case "ready_home/households/list":
            return { households };
          case "frontend/get_user_data":
            if (opts.failGetUserData) throw new Error("no user data");
            return { value: userData[msg.key as string] ?? null };
          case "frontend/set_user_data":
            if (opts.failSetUserData) throw new Error("not saved");
            userData[msg.key as string] = msg.value;
            return null;
          case "ready_home/settings":
            return settingsFor(entry ?? "none");
          case "ready_home/kit_templates/list":
            return { templates: [] };
          default:
            return {};
        }
      },
      subscribeMessage: async (cb: (m: unknown) => void, message: Record<string, unknown>) => {
        sent.push(message);
        const entry = message.config_entry_id as string | undefined;
        if (entry && opts.failData?.[entry]) throw new Error(opts.failData[entry]);
        if (message.type === "ready_home/households/subscribe" && failSubscribes > 0) {
          failSubscribes--;
          throw new Error("not now");
        }
        const sub: Sub = { message, cb, closed: false };
        subs.push(sub);
        if (message.type === "ready_home/households/subscribe") cb({ households });
        else cb(snapshotFor(entry ?? "none"));
        return () => {
          sub.closed = true;
        };
      },
    },
  } as unknown as HomeAssistant;

  return {
    hass,
    sent,
    subs,
    userData,
    ofType: (type: string) => sent.filter((m) => m.type === type),
    inventorySubs: () => subs.filter((s) => s.message.type === "ready_home/subscribe"),
    /** The server list changes but nothing is pushed (a missed push). */
    setHouseholdsSilently(next: HouseholdDto[]) {
      households = [...next];
    },
    /** The websocket reconnected. */
    reconnect() {
      readyListeners.forEach((cb) => cb());
    },
    readyListenerCount: () => readyListeners.size,
    /** Households change on the server: everyone subscribed gets the new list. */
    pushHouseholds(next: HouseholdDto[]) {
      households = [...next];
      for (const s of subs) {
        if (!s.closed && s.message.type === "ready_home/households/subscribe") {
          s.cb({ households });
        }
      }
    },
  };
}

export type PanelEl = HTMLElement & {
  hass: HomeAssistant;
  narrow: boolean;
  updateComplete: Promise<boolean>;
  _activeId: string | null;
};

export async function settle(el?: { updateComplete: Promise<boolean> }) {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el?.updateComplete;
  }
}

export async function mountWith(hass: HomeAssistant): Promise<PanelEl> {
  const el = document.createElement("ready-home-panel") as unknown as PanelEl;
  el.hass = hass;
  document.body.appendChild(el);
  await settle(el);
  return el;
}

export const switcherOf = (el: HTMLElement) =>
  el.shadowRoot!.querySelector<HTMLElement & { options: { value: string; label: string }[]; value: string }>(
    ".household-switcher hpu-select",
  );

export const pickHousehold = (el: HTMLElement, id: string) =>
  switcherOf(el)!.dispatchEvent(
    new CustomEvent("hpu-change", { detail: { value: id }, bubbles: true, composed: true }),
  );

export const itemNames = (el: HTMLElement) =>
  ((el as unknown as { _snapshot: Snapshot | null })._snapshot?.items ?? []).map((i) => i.name);
