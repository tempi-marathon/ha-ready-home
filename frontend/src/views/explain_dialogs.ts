/** Ready Home panel view. */

import { html, nothing } from "lit";
import type { ReadyHomePanel } from "../panel";

export function renderReadinessDialog(host: ReadyHomePanel) {
  const title = host._t("readiness.title");
  return html`
    <hpu-modal
      class="explain-dialog"
      open
      heading=${title}
      @hpu-close=${host._closeReadiness}
    >
      <p>${host._t("readiness.explain")}</p>
      <p class="field-hint">${host._t("readiness.example")}</p>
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
        <p>${host._t("completeness.explain")}</p>
        <p class="field-hint">${host._t("completeness.example")}</p>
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
            <section class="completeness-category">
              <div class="completeness-category-head">
                <span class="completeness-category-name">${name}</span>
                <span class="completeness-category-score">
                  ${c.complete}/${c.total} · ${host._pct(c.percent)}
                  ${c.missing.length === 0
                    ? html`<span
                        class="completeness-check"
                        title=${host._t("completeness.category_complete")}
                        aria-label=${host._t("completeness.category_complete")}
                        >✓</span
                      >`
                    : nothing}
                </span>
              </div>
              ${c.missing.length > 0
                ? html`<ul class="completeness-missing">
                    ${c.missing.map(
                      (m) => html`
                        <li>
                          <span class="completeness-item-name">${m.name}</span>
                          <span
                            class="completeness-reason ${m.expired
                              ? "completeness-reason-expired"
                              : ""}"
                            >${m.expired
                              ? host._t("completeness.expired")
                              : host._t("completeness.stock", {
                                  quantity: m.quantity,
                                  desired: m.desired_quantity,
                                })}</span
                          >
                        </li>
                      `,
                    )}
                  </ul>`
                : nothing}
            </section>
          `,
        )}
    </hpu-modal>
  `;
}
