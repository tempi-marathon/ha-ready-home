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

/**
 * The pending household to open on arrival: the newest one this user has not opened
 * yet, or null. The backend lists households oldest first (default first), so the
 * newest is the last one.
 */
export function firstOpenHousehold(
  households: HouseholdDto[],
  seen: readonly string[],
): string | null {
  const unseen = households.filter((h) => h.setup_pending === true && !seen.includes(h.config_entry_id));
  return unseen[unseen.length - 1]?.config_entry_id ?? null;
}

/** The seen list without ids of households that no longer exist. */
export function pruneSeen(households: HouseholdDto[], seen: readonly string[]): string[] {
  return seen.filter((id) => hasHousehold(households, id));
}

/** Every pending household counts as seen once the user arrived (one redirect, not a chain). */
export function markPendingSeen(households: HouseholdDto[], seen: readonly string[]): string[] {
  const pending = households.filter((h) => h.setup_pending === true).map((h) => h.config_entry_id);
  return pruneSeen(households, [...new Set([...seen, ...pending])]);
}
