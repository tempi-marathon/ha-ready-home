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

/**
 * The household this user last chose, stored on the server per Home Assistant user.
 * Returns `null` when nothing valid is stored; never throws.
 */
export async function getActiveHousehold(
  hass: HomeAssistant,
): Promise<string | null> {
  try {
    const result = await hass.connection.sendMessagePromise<{ value?: unknown } | null>({
      type: "frontend/get_user_data",
      key: USER_DATA_KEY,
    });
    const id = (result?.value as { household?: unknown } | null | undefined)?.household;
    return typeof id === "string" && id ? id : null;
  } catch {
    return null;
  }
}

/** Remember the user's choice on the server; a failure only means it is not remembered. */
export async function setActiveHousehold(
  hass: HomeAssistant,
  configEntryId: string,
): Promise<boolean> {
  try {
    await hass.connection.sendMessagePromise({
      type: "frontend/set_user_data",
      key: USER_DATA_KEY,
      value: { household: configEntryId },
    });
    return true;
  } catch {
    return false;
  }
}
