/** Which household the panel shows (pure; no Home Assistant access). */

import type { HouseholdDto } from "./api";

/** The default household: the backend lists the original (else oldest) one first. */
export function defaultHouseholdId(households: HouseholdDto[]): string | null {
  return households[0]?.config_entry_id ?? null;
}

export function hasHousehold(households: HouseholdDto[], id: string | null): boolean {
  return id != null && households.some((h) => h.config_entry_id === id);
}

/**
 * The household to show: the one in use while it still exists, else the saved choice
 * when it still exists, else the default. Never writes anything.
 */
export function resolveActiveHousehold(
  households: HouseholdDto[],
  saved: string | null,
  current: string | null = null,
): string | null {
  if (hasHousehold(households, current)) return current;
  if (hasHousehold(households, saved)) return saved;
  return defaultHouseholdId(households);
}
