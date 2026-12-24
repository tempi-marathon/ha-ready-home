/** Ready Home panel view. */

import { html, nothing } from "lit";
import type { ReadyHomePanel } from "../panel";
import { modalFocusAnchor } from "./modal_focus";
import { renderSettingsHelp } from "./settings_help";

export function renderReadinessDialog(host: ReadyHomePanel) {
  const title = host._t("readiness.title");
  return html`
    <hpu-modal
      class="explain-dialog"
      open
      heading=${title}
      @hpu-close=${host._closeReadiness}
    >
      ${modalFocusAnchor()}
      <p>${host._t("readiness.explain")}</p>
      <p class="field-hint">${host._t("readiness.example")}</p>
      ${renderSettingsHelp(host, "readiness")}
    </hpu-modal>
  `;
}

export function renderCompletenessDialog(host: ReadyHomePanel) {
  const completeness = host._snapshot?.completeness;
  const categories = Object.entries(completeness?.categories ?? {});
  const overall = host._completenessPercent();
  const title = host._t("completeness.title");
  const allComplete = categories.every(([, c]) => c.missing.length === 0);
  return html`
    <hpu-modal
      class="completeness-dialog"
      open
      heading=${title}
      @hpu-close=${host._closeCompleteness}
    >
        ${modalFocusAnchor()}
        <p>${host._t("completeness.explain")}</p>
        <p class="field-hint">${host._t("completeness.example")}</p>
        ${renderSettingsHelp(host, "completeness")}
        <div class="completeness-overall">
          ${host._t("completeness.overall")}:
          <strong>${host._pct(overall)}</strong>
        </div>
        ${allComplete
          ? html`<p class="completeness-all">
              ${host._t("completeness.all_complete")}
            </p>`
          : nothing}
        ${categories.map(
          ([name, c]) => html`
            <hpu-section class="completeness-category" heading=${name} compact>
              <hpu-badge
                slot="actions"
                tone=${c.missing.length === 0 ? "success" : "gray"}
              >
                ${c.complete}/${c.total} · ${host._pct(c.percent)}
                ${c.missing.length === 0
                  ? html`<span
                      class="completeness-check"
                      title=${host._t("completeness.category_complete")}
                      aria-label=${host._t("completeness.category_complete")}
                      >✓</span
                    >`
                  : nothing}
              </hpu-badge>
              ${c.missing.length > 0
                ? html`<hpu-list class="completeness-missing">
                    ${c.missing.map(
                      (m) => html`
                        <hpu-list-item
                          primary=${m.name}
                          secondary=${m.expired
                            ? host._t("completeness.expired")
                            : host._t("completeness.stock", {
                                quantity: m.quantity,
                                desired: m.desired_quantity,
                              })}
                          secondary-tone=${m.expired ? "danger" : nothing}
                        ></hpu-list-item>
                      `,
                    )}
                  </hpu-list>`
                : nothing}
            </hpu-section>
          `,
        )}
    </hpu-modal>
  `;
}
