/** Ready Home panel view: where to edit the settings behind a stat dialog. */

import { html } from "lit";
import type { ReadyHomePanel } from "../panel";

export type SettingsHelpKind = "water" | "food" | "pet_food" | "readiness" | "completeness";

/** Integration page in Home Assistant, where Configure opens the options flow. */
export const INTEGRATION_PATH = "/config/integrations/integration/ready_home";

/** Localized country name; "OTHER" and unknown codes fall back to a plain label. */
export function countryName(code: string, language: string, other: string): string {
  if (code === "OTHER") return other;
  try {
    return new Intl.DisplayNames([language], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function renderSettingsHelp(host: ReadyHomePanel, kind: SettingsHelpKind) {
  const admin = host._canWrite();
  const country = host._settings?.country;
  return html`<div class="settings-help">
    <p class="field-hint">${host._t(`settings_help.${kind}`)}</p>
    ${country
      ? html`<p class="field-hint settings-help-country">
          ${host._t("settings_help.country", {
            country: countryName(
              country,
              host.hass?.language ?? "en",
              host._t("settings_help.country_other"),
            ),
          })}
        </p>`
      : ""}
    ${admin
      ? html`<p class="field-hint">
          <a class="settings-help-link" href=${INTEGRATION_PATH}>${host._t("settings_help.link")}</a>
        </p>`
      : html`<p class="field-hint settings-help-admin">${host._t("settings_help.admin_only")}</p>`}
  </div>`;
}
