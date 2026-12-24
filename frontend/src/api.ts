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

/** Home Assistant frontend user data key holding the active household. */
export const USER_DATA_KEY = "ready_home";

/** What is stored per user under {@link USER_DATA_KEY}. */
export interface HouseholdPrefs {
  /** The household this user last chose, or null. */
  household: string | null;
  /** Pending households this user has already opened once (see `firstOpenHousehold`). */
  seen: string[];
}

/** Cap on stored ids: far above any real number of households, so the value cannot grow without bound. */
const MAX_SEEN = 50;

/**
 * Read the stored value. Old installs stored `{ household }` only, which stays valid
 * (`seen` is then empty); anything unusable is ignored.
 */
export function parseHouseholdPrefs(value: unknown): HouseholdPrefs {
  const raw = (value ?? {}) as { household?: unknown; seen?: unknown };
  const household = typeof raw.household === "string" && raw.household ? raw.household : null;
  const seen = Array.isArray(raw.seen)
    ? [...new Set(raw.seen.filter((id): id is string => typeof id === "string" && !!id))].slice(
        0,
        MAX_SEEN,
      )
    : [];
  return { household, seen };
}

/** The user's stored household choice and seen list; never throws. */
export async function getHouseholdPrefs(hass: HomeAssistant): Promise<HouseholdPrefs> {
  try {
    const result = await hass.connection.sendMessagePromise<{ value?: unknown } | null>({
      type: "frontend/get_user_data",
      key: USER_DATA_KEY,
    });
    return parseHouseholdPrefs(result?.value);
  } catch {
    return { household: null, seen: [] };
  }
}

/**
 * The household this user last chose, stored on the server per Home Assistant user.
 * Returns `null` when nothing valid is stored; never throws.
 */
export async function getActiveHousehold(hass: HomeAssistant): Promise<string | null> {
  return (await getHouseholdPrefs(hass)).household;
}

/**
 * Remember the user's choice (and which pending households they have opened) on the
 * server; a failure only means it is not remembered.
 */
export async function setActiveHousehold(
  hass: HomeAssistant,
  configEntryId: string | null,
  seen: readonly string[] = [],
): Promise<boolean> {
  try {
    await hass.connection.sendMessagePromise({
      type: "frontend/set_user_data",
      key: USER_DATA_KEY,
      value: {
        ...(configEntryId ? { household: configEntryId } : {}),
        seen: seen.slice(0, MAX_SEEN),
      },
    });
    return true;
  } catch {
    return false;
  }
}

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
