/** Ready Home panel view: where to edit the settings behind a stat dialog. */

import { html } from "lit";
import type { ReadyHomePanel } from "../panel";

export type SettingsHelpKind = "water" | "food" | "pet_food" | "readiness" | "completeness";

/** Integration page in Home Assistant, where Configure opens the options flow. */
export const INTEGRATION_PATH = "/config/integrations/integration/ready_home";

export function renderSettingsHelp(host: ReadyHomePanel, kind: SettingsHelpKind) {
  const admin = host._canWrite();
  return html`<div class="settings-help">
    <p class="field-hint">${host._t(`settings_help.${kind}`)}</p>
    ${admin
      ? html`<p class="field-hint">
          <a class="settings-help-link" href=${INTEGRATION_PATH}>${host._t("settings_help.link")}</a>
        </p>`
      : html`<p class="field-hint settings-help-admin">${host._t("settings_help.admin_only")}</p>`}
  </div>`;
}
