/** Persist Ready Home panel sort / filter / search across remounts. */

import {
  createViewState,
  parsers,
} from "@tempi-marathon/ha-panel-ui/helpers/view-state.js";

export const SORTS = ["name", "expiry", "quantity"] as const;
export type PanelSort = (typeof SORTS)[number];

export interface PanelViewState {
  search: string;
  /** Selected statuses; empty means all. */
  filterStatus: string[];
  filterLocation: string;
  filterCategory: string;
  filterReadiness: string;
  sort: PanelSort;
}

export const DEFAULT_PANEL_VIEW: PanelViewState = {
  search: "",
  filterStatus: [],
  filterLocation: "",
  filterCategory: "",
  filterReadiness: "",
  sort: "name",
};

/** Accepts the saved array, or the single string saved before multi-select ("all" = none). */
function parseStatuses(raw: unknown): string[] | undefined {
  if (typeof raw === "string") return raw && raw !== "all" ? [raw] : [];
  return parsers.stringArray(raw);
}

const VIEW_STORAGE_KEY = "ready_home.panel.view";

export const panelViewState = createViewState<PanelViewState>({
  storageKey: VIEW_STORAGE_KEY,
  defaults: DEFAULT_PANEL_VIEW,
  schema: {
    search: parsers.string,
    filterStatus: parseStatuses,
    filterLocation: parsers.string,
    filterCategory: parsers.string,
    filterReadiness: parsers.string,
    sort: parsers.oneOf(SORTS),
  },
});

/** Key used before households existed: one state shared by everything. */
export const LEGACY_VIEW_KEY = "default";

/**
 * One-time move of the old shared view state to the default household, so users keep
 * their filters and sort for the household they already had. A household that already
 * has its own state is left alone; the old key is removed either way.
 */
export function migrateLegacyViewState(defaultHouseholdId: string): void {
  try {
    const raw = localStorage.getItem(VIEW_STORAGE_KEY);
    if (!raw) return;
    const all = JSON.parse(raw) as Record<string, unknown> | null;
    if (!all || typeof all !== "object" || Array.isArray(all)) return;
    if (!(LEGACY_VIEW_KEY in all) || defaultHouseholdId === LEGACY_VIEW_KEY) return;
    if (!(defaultHouseholdId in all)) all[defaultHouseholdId] = all[LEGACY_VIEW_KEY];
    delete all[LEGACY_VIEW_KEY];
    localStorage.setItem(VIEW_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Storage unavailable or unreadable: the view simply starts from its defaults.
  }
}
