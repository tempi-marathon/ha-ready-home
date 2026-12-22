/** Ready Home panel view: what a non-admin sees on a household that is still being set up. */

import { html } from "lit";
import type { ReadyHomePanel } from "../panel";
import { INTEGRATION_PATH } from "./settings_help";

/**
 * Only an administrator can finish setting up. The household switcher stays available
 * (it is outside this notice), so nobody is stuck here.
 */
export function renderPendingNotice(host: ReadyHomePanel) {
  return html`
    <hpu-section class="pending-notice" heading=${host._t("wizard.pending_title")}>
      <p role="status">${host._t("wizard.pending_notice")}</p>
      <p class="field-hint">${host._t("wizard.pending_remove_hint")}</p>
      <p class="field-hint">
        <a class="settings-help-link" href=${INTEGRATION_PATH}>${host._t("wizard.pending_link")}</a>
      </p>
    </hpu-section>
  `;
}
