/** Shared websocket / DTO types for Ready Home. */

import type { HomeAssistant } from "./types";

export interface InventoryItemDto {
  id: string;
  name: string;
  quantity: number;
  desired_quantity: number;
  unit: string;
  location: string;
  category: string;
  notes?: string;
  barcode?: string;
  priority: string;
  expiry_date: string | null;
  contents_per_unit?: number | null;
  contents_unit?: string | null;
  calories_per_content?: number | null;
  liters_per_unit?: number | null;
  calories_per_unit?: number | null;
}

export interface Snapshot {
  items: InventoryItemDto[];
  assessment: Record<string, unknown>;
  buckets: {
    expired: InventoryItemDto[];
    within_urgent: InventoryItemDto[];
    within_expiring: InventoryItemDto[];
    low_stock: InventoryItemDto[];
  };
  completeness?: {
    overall_percent: number | null;
    categories: Record<
      string,
      CategoryCompletenessDto
    >;
  };
  /** Present on subscribe/list pushes; optional for older clients. */
  settings?: SettingsDto;
}

export interface MissingItemDto {
  id: string;
  name: string;
  quantity: number;
  desired_quantity: number;
  expired: boolean;
}

export interface CategoryCompletenessDto {
  percent: number;
  complete: number;
  total: number;
  missing: MissingItemDto[];
}

export interface SettingsDto {
  number_of_people: number | null;
  duration_hours: number;
  water_liters_per_person_per_day: number;
  calories_per_person_per_day: number;
  locations: string[];
  categories: string[];
  food_categories: string[];
  water_categories: string[];
  expiring_days: number;
  urgent_days: number;
  todo_entity_id?: string | null;
  auto_push_restock?: boolean;
  /** Added with age categories; absent when the backend is older than the panel. */
  age_categories?: AgeCategoryDto[];
  daily_calories?: number | null;
  daily_water_liters?: number | null;
  /** Added with pets; absent when the backend is older than the panel. */
  pets?: PetDto[];
  pet_food_categories?: string[];
  daily_pet_food_grams?: number;
  daily_pet_water_liters?: number;
  target_breakdown?: TargetBreakdownDto;
  /** Added with households; ISO code from the supported list or "OTHER". Absent on older backends. */
  country?: string;
}

/** One household (config entry), as sent by `ready_home/households/list`. */
export interface HouseholdDto {
  config_entry_id: string;
  name: string;
  /** ISO code from the supported list or "OTHER". */
  country?: string;
  setup_pending?: boolean;
  loaded?: boolean;
}

export interface PetDto {
  id: string;
  name: string;
  type?: string;
  food_grams_per_day: number;
  water_liters_per_day: number;
}

/** Per-group target subtotals over the full duration (no UI yet). */
export interface TargetBreakdownDto {
  water_liters: { age_categories: Record<string, number>; pets: Record<string, number> };
  food_calories: { age_categories: Record<string, number> };
  pet_food_grams: { pets: Record<string, number> };
}

export interface AgeCategoryDto {
  key: string;
  count: number;
  calories_per_day: number;
  water_liters_per_day: number;
}

export interface KitTemplateDto {
  id: string;
  name: string;
  description: string;
  item_count: number;
  items: Array<{
    /** Stable identity of the item; ignores are stored by it, not by name. */
    key: string;
    name: string;
    category: string;
    desired_quantity: number;
    quantity: number;
    priority: string;
    unit: string;
    /** True when the household chose to ignore this template item. */
    ignored: boolean;
  }>;
}

/** Websocket command with the household added when one is known. */
function forHousehold<T extends Record<string, unknown>>(
  message: T,
  configEntryId?: string | null,
): T & { config_entry_id?: string } {
  return configEntryId ? { ...message, config_entry_id: configEntryId } : message;
}

export async function listItems(
  hass: HomeAssistant,
  configEntryId?: string | null,
): Promise<Snapshot> {
  return hass.connection.sendMessagePromise<Snapshot>(
    forHousehold({ type: "ready_home/items/list" }, configEntryId),
  );
}

export async function getSettings(
  hass: HomeAssistant,
  configEntryId?: string | null,
): Promise<SettingsDto> {
  return hass.connection.sendMessagePromise<SettingsDto>(
    forHousehold({ type: "ready_home/settings" }, configEntryId),
  );
}

export async function subscribeInventory(
  hass: HomeAssistant,
  callback: (snapshot: Snapshot) => void,
  configEntryId?: string | null,
): Promise<() => void> {
  return hass.connection.subscribeMessage<Snapshot>(
    callback,
    forHousehold({ type: "ready_home/subscribe" }, configEntryId),
  );
}

/** The barcode lookup does not depend on a household and takes no household id. */
export async function lookupBarcode(
  hass: HomeAssistant,
  barcode: string,
): Promise<{
  name: string;
  brand: string;
  contents_per_unit: number | null;
  contents_unit: string | null;
  calories_per_100g: number | null;
  calories_per_100ml: number | null;
  barcode: string;
}> {
  return hass.connection.sendMessagePromise({
    type: "ready_home/barcode/lookup",
    barcode,
  });
}

/** Ignore or restore template items (admin only; rejects otherwise). */
export async function setKitTemplateItemsIgnored(
  hass: HomeAssistant,
  templateId: string,
  itemKeys: string[],
  ignored: boolean,
  configEntryId?: string | null,
): Promise<void> {
  await hass.connection.sendMessagePromise(
    forHousehold(
      {
        type: "ready_home/kit_templates/set_ignored",
        template_id: templateId,
        item_keys: itemKeys,
        ignored,
      },
      configEntryId,
    ),
  );
}

export async function listKitTemplates(
  hass: HomeAssistant,
  configEntryId?: string | null,
): Promise<KitTemplateDto[]> {
  const result = await hass.connection.sendMessagePromise<{
    templates: KitTemplateDto[];
  }>(forHousehold({ type: "ready_home/kit_templates/list" }, configEntryId));
  return result.templates;
}

/** Households that are valid in a pushed or returned payload; anything else is dropped. */
export function parseHouseholds(raw: unknown): HouseholdDto[] | null {
  const list = (raw as { households?: unknown } | null | undefined)?.households;
  if (!Array.isArray(list)) return null;
  return list.filter(
    (h): h is HouseholdDto =>
      !!h &&
      typeof (h as HouseholdDto).config_entry_id === "string" &&
      typeof (h as HouseholdDto).name === "string",
  );
}

/** All households, default first. `null` when the backend does not answer with a list. */
export async function listHouseholds(
  hass: HomeAssistant,
): Promise<HouseholdDto[] | null> {
  return parseHouseholds(
    await hass.connection.sendMessagePromise({ type: "ready_home/households/list" }),
  );
}

/** Live list of households; the callback also gets the current list right away. */
export async function subscribeHouseholds(
  hass: HomeAssistant,
  callback: (households: HouseholdDto[]) => void,
): Promise<() => void> {
  return hass.connection.subscribeMessage<unknown>(
    (message) => {
      const list = parseHouseholds(message);
      if (list) callback(list);
    },
    { type: "ready_home/households/subscribe" },
  );
}

// The per-user preferences (active household, seen list, last view) live in `prefs.ts`.

/** Answers the wizard sends with every preview and apply call (nothing is kept on the server). */
export interface WizardAnswersDto {
  counts: Record<string, number>;
  duration_hours: number;
  pets: Array<{
    name: string;
    type?: string;
    food_grams_per_day: number;
    water_liters_per_day: number;
  }>;
}

export interface WizardRowDto {
  key: string;
  name: string;
  category: string;
  desired_quantity: number;
  priority: string;
  unit: string;
  /** The household stored an ignore for this row. */
  ignored: boolean;
  /** An item with this name is already in the inventory (skipped on apply). */
  exists: boolean;
  /** `official`: a public source states the quantity; `suggestion`: ours. */
  basis: "official" | "suggestion";
  sources: string[];
  /** Key into `texts`, or null. */
  hint: string | null;
}

export interface WizardTemplateDto {
  id: string;
  name: string;
  items: WizardRowDto[];
}

export interface WizardPreviewDto {
  targets: { water_liters: number; food_kcal: number; pet_food_g: number };
  on_hand?: { water_liters: number; food_kcal: number; pet_food_g: number };
  templates: WizardTemplateDto[];
  cash: { amount: number; currency: string };
  default_duration_hours?: number;
  duration_note?: string;
  /** Whether the official minimum guidance is verified for the household's country. */
  guidance?: { verified: boolean; country: string };
  /** Texts for every hint key, the duration note and the review lines, per language. */
  texts: Record<string, { en: string; nl?: string }>;
}

export interface WizardApplyResult {
  added_count: number;
  skipped_count: number;
  ignored_count: number;
  setup_pending: boolean;
}

/** Scaled suggestions for the answers; read-only. */
export async function wizardPreview(
  hass: HomeAssistant,
  answers: WizardAnswersDto,
  configEntryId?: string | null,
): Promise<WizardPreviewDto> {
  return hass.connection.sendMessagePromise<WizardPreviewDto>(
    forHousehold({ type: "ready_home/wizard/preview", answers }, configEntryId),
  );
}

/**
 * Add the chosen rows and store the new ignores in one atomic step (admin only). The
 * server scales the quantities. A pending household also saves the answers as its settings.
 */
export async function wizardApply(
  hass: HomeAssistant,
  answers: WizardAnswersDto,
  selected: Record<string, string[]>,
  ignored: Record<string, string[]>,
  configEntryId?: string | null,
): Promise<WizardApplyResult> {
  return hass.connection.sendMessagePromise<WizardApplyResult>(
    forHousehold(
      { type: "ready_home/wizard/apply", answers, selected, ignored },
      configEntryId,
    ),
  );
}

/** Mark a pending household as set up without creating anything (Skip; admin only). */
export async function wizardComplete(
  hass: HomeAssistant,
  configEntryId?: string | null,
): Promise<void> {
  await hass.connection.sendMessagePromise(
    forHousehold({ type: "ready_home/wizard/complete" }, configEntryId),
  );
}

// ---- Notifications (ready_home/notifications/*; absent on backends older than 0.6) ----

export interface NotificationActionDto {
  id?: string;
  kind: string;
  status?: string;
  dialog?: string;
  href?: string;
  label_key?: string;
}

export interface NotificationTextsDto {
  title?: Record<string, string>;
  body?: Record<string, string[]>;
  link?: string | null;
}

export interface NotificationDto {
  id: string;
  type: string;
  kind?: string;
  source?: string;
  severity: string;
  config_entry_id: string | null;
  household: string | null;
  created_at?: string;
  updated_at?: string;
  rev?: number;
  params: Record<string, unknown>;
  actions: NotificationActionDto[];
  /** System notifications only (what's new, migration notes): title and lines per language. */
  texts: NotificationTextsDto | null;
  read: boolean;
  dismissed: boolean;
}

export interface NotificationsPayload {
  notifications: NotificationDto[];
  unread_count: number;
  supported_action_kinds: string[];
}

/** True for the answer of a backend that does not know the command (older integration). */
export function isUnknownCommand(err: unknown): boolean {
  return (err as { code?: unknown } | null | undefined)?.code === "unknown_command";
}

export async function listNotifications(
  hass: HomeAssistant,
  opts: { configEntryId?: string | null; includeDismissed?: boolean } = {},
): Promise<NotificationsPayload> {
  return hass.connection.sendMessagePromise<NotificationsPayload>(
    forHousehold(
      {
        type: "ready_home/notifications/list",
        ...(opts.includeDismissed ? { include_dismissed: true } : {}),
      },
      opts.configEntryId,
    ),
  );
}

/** Live list for every household plus the system notifications (the panel filters by scope). */
export async function subscribeNotifications(
  hass: HomeAssistant,
  callback: (payload: unknown) => void,
): Promise<() => void> {
  return hass.connection.subscribeMessage<unknown>(callback, {
    type: "ready_home/notifications/subscribe",
  });
}

/** Mark notifications read for the calling user: some ids, or everything in a scope. */
export async function markNotificationsRead(
  hass: HomeAssistant,
  target: { ids: string[] } | { all: true; configEntryId?: string | null },
): Promise<{ unread_count: number }> {
  const message =
    "ids" in target
      ? { type: "ready_home/notifications/mark_read", ids: target.ids }
      : forHousehold(
          { type: "ready_home/notifications/mark_read", all: true },
          target.configEntryId,
        );
  return hass.connection.sendMessagePromise(message);
}

export async function dismissNotifications(
  hass: HomeAssistant,
  ids: string[],
): Promise<{ unread_count: number }> {
  return hass.connection.sendMessagePromise({
    type: "ready_home/notifications/dismiss",
    ids,
  });
}
