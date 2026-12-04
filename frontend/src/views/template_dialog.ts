/** Ready Home panel view. */

import type { KitTemplateDto } from "../api";
import { selectedItems, toggleState } from "../template_selection";
import { html, nothing } from "lit";
import { state } from "lit/decorators.js";
import type { ReadyHomePanel } from "../panel";

export function renderTemplateCard(host: ReadyHomePanel, tpl: KitTemplateDto) {
  const missing = host._templateMissing(tpl);
  const unchecked = host._templateUnchecked[tpl.id] ?? new Set<string>();
  const selected = selectedItems(missing, unchecked);
  const state = toggleState(missing, unchecked);
  return html`
    <div class="template-card">
      <div class="template-card-body">
        <strong>${tpl.name}</strong>
        <p>${tpl.description}</p>
        <span class="item-count"
          >${missing.length
            ? host._t("template.to_add", { n: missing.length })
            : host._t("template.none_missing")}</span
        >
      </div>
      ${missing.length
        ? html`
            <details class="template-items">
              <summary>${host._t("template.items")}</summary>
              <hpu-checkbox
                class="template-item template-select-all"
                .checked=${state === "all"}
                .indeterminate=${state === "partial"}
                @hpu-change=${() => host._toggleTemplateAll(tpl)}
                >${host._t("template.select_all")}</hpu-checkbox
              >
              ${missing.map(
                (item) => html`
                  <hpu-checkbox
                    class="template-item"
                    .checked=${!unchecked.has(item.name)}
                    @hpu-change=${(e: CustomEvent<{ checked: boolean }>) =>
                      host._toggleTemplateItem(
                        tpl,
                        item.name,
                        e.detail.checked,
                      )}
                    >${item.name}</hpu-checkbox
                  >
                `,
              )}
            </details>
          `
        : nothing}
      ${host._mdButton(
        host._t("template.add_selected", { n: selected.length }),
        {
          variant: "filled",
          disabled: host._templateBusy || selected.length === 0,
          onClick: () => void host._applyTemplate(tpl),
        },
      )}
    </div>
  `;
}

export function renderTemplateDialog(host: ReadyHomePanel) {
  return html`
    <hpu-modal
      open
      fullscreen-mobile
      heading=${host._t("dialog.template_title")}
      @hpu-close=${host._closeTemplates}
    >
      <p class="field-hint">${host._t("template.skip_existing")}</p>
      <div class="template-list">
        ${host._templates.map((tpl) => renderTemplateCard(host, tpl))}
      </div>
      <div slot="actions">
        ${host._mdButton(host._t("action.close"), {
          variant: "text",
          onClick: host._closeTemplates,
        })}
      </div>
    </hpu-modal>
  `;
}
