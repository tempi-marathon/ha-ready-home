/** Household switcher: a select in the page, shown only when there are several households. */

import { html, nothing, type TemplateResult } from "lit";
import "@tempi-marathon/ha-panel-ui/components/select/select.js";
import type { HouseholdDto } from "./api";
import { countryName } from "./views/settings_help";

export interface SwitcherOptions {
  households: HouseholdDto[];
  activeId: string | null;
  language: string;
  /** Localizer for `switcher.*` and `settings_help.country_other`. */
  t: (key: string, vars?: Record<string, string | number>) => string;
  onChange: (configEntryId: string) => void;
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
  return html`
    <div class="household-switcher">
      <hpu-select
        class="household-select"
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
