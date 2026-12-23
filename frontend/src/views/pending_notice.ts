/** Ready Home panel view: what a non-admin sees on a household that is still being set up. */

import { html } from "lit";
import type { ReadyHomePanel } from "../panel";

/**
 * Only an administrator can finish setting up. The household switcher stays available
 * (it is outside this notice), so nobody is stuck here. No link to the settings: a
 * non-administrator cannot open that page.
 */
export function renderPendingNotice(host: ReadyHomePanel) {
  return html`
    <hpu-section class="pending-notice" heading=${host._t("wizard.pending_title")}>
      <p role="status">${host._t("wizard.pending_notice")}</p>
    </hpu-section>
  `;
}
