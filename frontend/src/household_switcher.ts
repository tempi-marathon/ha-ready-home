/** Household switcher: a select in the page, shown only when there are several households. */

import { html, nothing, type TemplateResult } from "lit";
import "@tempi-marathon/ha-panel-ui/components/select/select.js";
import type { HouseholdDto } from "./api";
import { countryName } from "./views/settings_help";

/** The phone layout: the same breakpoint the panel styles use (`@media (max-width: 720px)`). */
export const PHONE_QUERY = "(max-width: 720px)";

/** Panel width the header needs for the logo, the compact picker (about 8rem) and the right-hand buttons. */
const HEADER_BASE_WIDTH = 400;
const HEADER_WIDTH_PER_BUTTON = 120;

export type SwitcherPlacement = "header" | "row";

/**
 * Where the picker goes: next to the logo in the header when there is room, otherwise (a
 * phone, or a header that would squeeze the action buttons) on its own row above the cards.
 * `width` is the panel's own width; 0 means not measured yet.
 */
export function householdPlacement(opts: {
  phone: boolean;
  /** Number of always-visible buttons on the right of the header. */
  buttons: number;
  width: number;
}): SwitcherPlacement {
  if (opts.phone) return "row";
  if (opts.width <= 0) return "header";
  const needed = HEADER_BASE_WIDTH + HEADER_WIDTH_PER_BUTTON * opts.buttons;
  return opts.width >= needed ? "header" : "row";
}

export interface SwitcherOptions {
  households: HouseholdDto[];
  activeId: string | null;
  language: string;
  /** Localizer for `switcher.*` and `settings_help.country_other`. */
  t: (key: string, vars?: Record<string, string | number>) => string;
  onChange: (configEntryId: string) => void;
  /** Small control for the header (default: normal size on its own row). */
  compact?: boolean;
  /**
   * Use the browser's own select (on a phone). The styled one is a text field underneath, which
   * brings up the keyboard and, on iOS, the AutoFill bar.
   */
  native?: boolean;
}

/** Option text: the household name, its country, and a note when it cannot be opened. */
export function householdOptionLabel(
  household: HouseholdDto,
  language: string,
  t: SwitcherOptions["t"],
): string {
  const name = household.loaded === false
    ? t("switcher.option_unavailable", { name: household.name })
    : household.name;
  if (!household.country) return name;
  const country = countryName(household.country, language, t("settings_help.country_other"));
  return `${name} · ${country}`;
}

/**
 * Nothing with one household (or none), so single-household installs look as before.
 * Otherwise a select that is always usable, whatever state the active household is in.
 */
export function renderHouseholdSwitcher(opts: SwitcherOptions): TemplateResult | typeof nothing {
  const { households, activeId } = opts;
  if (households.length < 2) return nothing;
  const active = households.find((h) => h.config_entry_id === activeId);
  return html`
    <div class="household-switcher ${opts.compact ? "compact" : ""}">
      <hpu-select
        class="household-select"
        ?native=${opts.native ?? false}
        size=${opts.compact ? "sm" : "md"}
        title=${active ? householdOptionLabel(active, opts.language, opts.t) : ""}
        hide-label
        label=${opts.t("switcher.label")}
        .options=${households.map((h) => ({
          value: h.config_entry_id,
          label: householdOptionLabel(h, opts.language, opts.t),
        }))}
        .value=${activeId ?? ""}
        @hpu-change=${(e: CustomEvent<{ value: string }>) => {
          const id = e.detail?.value;
          if (id && id !== activeId) opts.onChange(id);
        }}
      ></hpu-select>
    </div>
  `;
}
