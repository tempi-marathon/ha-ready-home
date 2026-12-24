/** Test helpers: a fake Home Assistant connection with several households. */

import { vi } from "vitest";
import type { HouseholdDto, NotificationDto, SettingsDto, Snapshot, WizardPreviewDto } from "./api";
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

/** The same preview for a country whose guidance is not verified (as the server sends it). */
export function unverifiedPreview(preview: WizardPreviewDto = PREVIEW): WizardPreviewDto {
  const { duration_min_verified: _a, detail_official: _b, ...texts } = preview.texts;
  return {
    ...preview,
    guidance: { verified: false, country: "CH" },
    texts: {
      ...texts,
      duration_min_common: { en: "A common minimum is 72 hours.", nl: "Een gangbaar minimum is 72 uur." },
      review_footer_common: { en: "Quantities are our estimates.", nl: "Hoeveelheden zijn onze schattingen." },
    },
    templates: preview.templates.map((t) => ({
      ...t,
      items: t.items.map((r) => ({ ...r, basis: "suggestion" as const })),
    })),
  };
}

/** A preview as the backend sends it: two templates, one stored ignore, one owned item. */
export const PREVIEW: WizardPreviewDto = {
  targets: { water_liters: 18, food_kcal: 33000, pet_food_g: 0 },
  on_hand: { water_liters: 0, food_kcal: 0, pet_food_g: 0 },
  cash: { amount: 170, currency: "EUR" },
  default_duration_hours: 72,
  duration_note: "duration_note",
  guidance: { verified: true, country: "NL" },
  texts: {
    duration_note: {
      en: "A common minimum is 72 hours.",
      nl: "Een gangbaar minimum is 72 uur.",
    },
    duration_min_verified: {
      en: "Minimum recommended by the EU.",
      nl: "Minimaal aanbevolen door de EU.",
    },
    detail_official: {
      en: "Minimum recommended by the EU.",
      nl: "Minimaal aanbevolen door de EU.",
    },
    detail_estimate: { en: "Quantity is an estimate. You can change it after setup by editing the item in your inventory.", nl: "De hoeveelheid is een schatting. Je kunt die na de installatie aanpassen door het item in je voorraad te bewerken." },
    detail_estimate_add: { en: "Quantity is an estimate. You can change it after adding by editing the item.", nl: "De hoeveelheid is een schatting. Je kunt die na het toevoegen aanpassen door het item te bewerken." },
    detail_no_source: { en: "Our addition, not on public lists.", nl: "Onze aanvulling, staat niet op openbare lijsten." },
    review_footer: { en: "Generic guidance, not medical advice.", nl: "Algemeen advies, geen medisch advies." },
    review_reminder: { en: "Check your kit every 6 months.", nl: "Controleer je pakket elke 6 maanden." },
    hint_pet_water: { en: "About 50 ml per kg per day.", nl: "Ongeveer 50 ml per kg per dag." },
    hint_water: { en: "Includes cooking and hygiene.", nl: "Inclusief koken en hygiëne." },
  },
  templates: [
    {
      id: "water_food",
      name: "Water and food",
      items: [
        {
          key: "drinking_water",
          name: "Drinking water",
          category: "Water",
          desired_quantity: 12,
          priority: "essential",
          unit: "bottle",
          ignored: false,
          exists: false,
          basis: "official",
          sources: ["S1", "S3"],
          hint: "hint_water",
        },
        {
          key: "food_ready_to_eat",
          name: "Ready-to-eat food",
          category: "Food",
          desired_quantity: 17,
          priority: "essential",
          unit: "pack",
          ignored: false,
          exists: false,
          basis: "suggestion",
          sources: [],
          hint: null,
        },
        {
          key: "can_opener",
          name: "Can opener",
          category: "Tools",
          desired_quantity: 1,
          priority: "important",
          unit: "piece",
          ignored: true,
          exists: false,
          basis: "suggestion",
          sources: [],
          hint: null,
        },
      ],
    },
    {
      id: "go_bag",
      name: "Go bag",
      items: [
        {
          key: "emergency_cash",
          name: "Emergency cash",
          category: "Other",
          desired_quantity: 170,
          priority: "important",
          unit: "piece",
          ignored: false,
          exists: false,
          basis: "official",
          sources: ["S1"],
          hint: null,
        },
        {
          key: "spare_keys",
          name: "Spare keys",
          category: "Other",
          desired_quantity: 1,
          priority: "optional",
          unit: "piece",
          ignored: false,
          exists: true,
          basis: "suggestion",
          sources: [],
          hint: null,
        },
      ],
    },
  ],
};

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
  /** Extra saved settings (for example `age_categories`) merged into every household's settings. */
  settings?: Partial<SettingsDto>;
  /** The inventory snapshot per household (default: one item). */
  snapshot?: (id: string) => Snapshot;
  /**
   * The notifications this fake backend holds. Left out, the backend is "old": every
   * notifications command answers `unknown_command`, as a 0.5.x integration does.
   */
  notifications?: NotificationDto[];
  /** Answer wizard calls with these (mutable through `fake.wizard`). */
  wizard?: {
    preview?: WizardPreviewDto;
    /** A websocket error (code and message) for the next apply calls until cleared. */
    applyError?: { code: string; message: string } | null;
    completeError?: { code: string; message: string } | null;
    previewError?: { code: string; message: string } | null;
  };
}

type Sub = { message: Record<string, unknown>; cb: (m: unknown) => void; closed: boolean };

export function createFake(opts: FakeOptions) {
  const sent: Record<string, unknown>[] = [];
  const subs: Sub[] = [];
  const userData = opts.userData ?? {};
  let households = [...opts.households];
  let failSubscribes = opts.failHouseholdSubscribes ?? 0;
  const readyListeners = new Set<() => void>();

  const wizard = opts.wizard ?? {};
  let notes: NotificationDto[] | undefined = opts.notifications ? [...opts.notifications] : undefined;
  const unknownCommand = () => Object.assign(new Error("Unknown command."), { code: "unknown_command" });
  const unread = () => (notes ?? []).filter((n) => !n.read && !n.dismissed).length;
  const notePayload = () => ({
    notifications: (notes ?? []).filter((n) => !n.dismissed),
    unread_count: unread(),
    supported_action_kinds: ["open_inventory", "open_dialog", "open_link"],
  });
  const pushNotes = () => {
    for (const sub of subs) {
      if (!sub.closed && sub.message.type === "ready_home/notifications/subscribe") sub.cb(notePayload());
    }
  };
  const pushList = () => {
    for (const sub of subs) {
      if (!sub.closed && sub.message.type === "ready_home/households/subscribe") {
        sub.cb({ households });
      }
    }
  };
  /** What the backend does when a pending household is set up: the flag goes, a push follows. */
  const finishSetup = (id: string | undefined) => {
    households = households.map((h) => (h.config_entry_id === id ? { ...h, setup_pending: false } : h));
    pushList();
  };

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
        if (String(msg.type).startsWith("ready_home/notifications/") && !notes) throw unknownCommand();
        switch (msg.type) {
          case "ready_home/notifications/list":
            return notePayload();
          case "ready_home/notifications/mark_read": {
            const ids = msg.all ? notes!.map((n) => n.id) : (msg.ids as string[]);
            notes = notes!.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n));
            pushNotes();
            return { unread_count: unread() };
          }
          case "ready_home/notifications/dismiss": {
            const ids = msg.ids as string[];
            notes = notes!.map((n) => (ids.includes(n.id) ? { ...n, read: true, dismissed: true } : n));
            pushNotes();
            return { unread_count: unread() };
          }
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
            return { ...settingsFor(entry ?? "none"), ...opts.settings };
          case "ready_home/kit_templates/list":
            return { templates: [] };
          case "ready_home/wizard/preview":
            if (wizard.previewError) throw wizard.previewError;
            return wizard.preview ?? PREVIEW;
          case "ready_home/wizard/apply": {
            if (wizard.applyError) throw wizard.applyError;
            const wasPending = households.find((h) => h.config_entry_id === entry)?.setup_pending;
            if (wasPending) finishSetup(entry);
            return { added_count: 3, skipped_count: 1, ignored_count: 0, setup_pending: false };
          }
          case "ready_home/wizard/complete":
            if (wizard.completeError) throw wizard.completeError;
            finishSetup(entry);
            return { setup_pending: false };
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
        if (message.type === "ready_home/notifications/subscribe") {
          if (!notes) throw unknownCommand();
          const sub: Sub = { message, cb, closed: false };
          subs.push(sub);
          cb(notePayload());
          return () => {
            sub.closed = true;
          };
        }
        const sub: Sub = { message, cb, closed: false };
        subs.push(sub);
        if (message.type === "ready_home/households/subscribe") cb({ households });
        else {
          const snap = opts.snapshot?.(entry ?? "none") ?? snapshotFor(entry ?? "none");
          cb({ ...snap, settings: { ...(snap.settings ?? settingsFor(entry ?? "none")), ...opts.settings } });
        }
        return () => {
          sub.closed = true;
        };
      },
    },
  } as unknown as HomeAssistant;

  return {
    hass,
    wizard,
    sent,
    subs,
    userData,
    ofType: (type: string) => sent.filter((m) => m.type === type),
    inventorySubs: () => subs.filter((s) => s.message.type === "ready_home/subscribe"),
    /** An inventory change on the server: everyone subscribed to that household gets it. */
    pushSnapshot(id: string, snap: Snapshot) {
      for (const sub of subs) {
        if (!sub.closed && sub.message.type === "ready_home/subscribe" && sub.message.config_entry_id === id) {
          sub.cb({ ...snap, settings: { ...settingsFor(id), ...opts.settings } });
        }
      }
    },
    /** The server list changes but nothing is pushed (a missed push). */
    setHouseholdsSilently(next: HouseholdDto[]) {
      households = [...next];
    },
    /** The notifications change on the server: every subscriber gets the new list. */
    setNotifications(next: NotificationDto[]) {
      notes = [...next];
      pushNotes();
    },
    notificationSubs: () => subs.filter((s) => s.message.type === "ready_home/notifications/subscribe"),
    /** The websocket reconnected. */
    reconnect() {
      readyListeners.forEach((cb) => cb());
    },
    readyListenerCount: () => readyListeners.size,
    /** Households change on the server: everyone subscribed gets the new list. */
    pushHouseholds(next: HouseholdDto[]) {
      households = [...next];
      pushList();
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

/** Open the panel on a view the way a link does: the URL hash (it wins over anything remembered). */
export function showView(view: "dashboard" | "inventory", status?: string): void {
  history.replaceState(null, "", `${location.pathname}#${view}${status ? `?status=${status}` : ""}`);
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

/** A notification as the backend sends it (conditions carry type and params, no texts). */
export function note(over: Partial<NotificationDto> & { id: string; type: string }): NotificationDto {
  return {
    kind: "condition",
    source: "stock",
    severity: "warning",
    config_entry_id: "home1",
    household: "Home",
    created_at: "2026-12-24T08:00:00+00:00",
    updated_at: "2026-12-24T08:00:00+00:00",
    rev: 1,
    params: {},
    actions: [],
    texts: null,
    read: false,
    dismissed: false,
    ...over,
  };
}
