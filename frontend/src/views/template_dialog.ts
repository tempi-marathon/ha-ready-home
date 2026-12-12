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
  const ignored = host._templateIgnored(tpl);
  const showIgnored = !!host._templateShowIgnored[tpl.id];
  return html`
    <hpu-section
      class="template-card"
      heading=${tpl.name}
      description=${tpl.description}
      compact
    >
      <hpu-badge slot="actions" tone="gray" class="item-count"
        >${missing.length
          ? host._t("template.to_add", { n: missing.length })
          : host._t("template.none_missing")}</hpu-badge
      >
      ${missing.length
        ? html`
            <hpu-section
              class="template-items"
              heading=${host._t("template.items")}
              collapsible
              .open=${false}
              plain
              compact
            >
              <hpu-checkbox
                class="template-item template-select-all"
                .checked=${state === "all"}
                .indeterminate=${state === "partial"}
                @hpu-change=${() => host._toggleTemplateAll(tpl)}
                >${host._t("template.select_all")}</hpu-checkbox
              >
              ${missing.map(
                (item) => html`
                  <div class="template-row">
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
                    ${host._mdButton(host._t("template.ignore"), {
                      variant: "text",
                      disabled: host._templateBusy,
                      onClick: () =>
                        void host._setTemplateIgnored(tpl, item.name, true),
                    })}
                  </div>
                `,
              )}
            </hpu-section>
          `
        : nothing}
      ${ignored.length
        ? html`
            <div class="template-ignored">
              ${host._mdButton(
                host._t(
                  showIgnored
                    ? "template.hide_ignored"
                    : "template.show_ignored",
                  { n: ignored.length },
                ),
                {
                  variant: "text",
                  onClick: () => host._toggleTemplateShowIgnored(tpl),
                },
              )}
              ${showIgnored
                ? ignored.map(
                    (item) => html`
                      <div class="template-row template-ignored-row">
                        <span class="template-item">${item.name}</span>
                        ${host._mdButton(host._t("template.restore"), {
                          variant: "text",
                          disabled: host._templateBusy,
                          onClick: () =>
                            void host._setTemplateIgnored(
                              tpl,
                              item.name,
                              false,
                            ),
                        })}
                      </div>
                    `,
                  )
                : nothing}
            </div>
          `
        : nothing}
      <div slot="footer">
        ${host._mdButton(
          host._t("template.add_selected", { n: selected.length }),
          {
            variant: "filled",
            disabled: host._templateBusy || selected.length === 0,
            onClick: () => void host._applyTemplate(tpl),
          },
        )}
      </div>
    </hpu-section>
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
