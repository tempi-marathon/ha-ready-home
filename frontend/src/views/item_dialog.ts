/** Ready Home panel view. */

import { CONTENTS_UNITS, PRIORITIES, STOCK_UNITS, ucfirst } from "../panel_constants";
import { sanitizeDecimal } from "../inventory_view";
import { useNativeSelect, useSearchableSelect } from "../native_selects";
import { html, nothing, type TemplateResult } from "lit";
import type { ReadyHomePanel } from "../panel";

export function renderItemDialog(host: ReadyHomePanel) {
  const f = host._form;
  const locations = host._optionList(
    host._settings?.locations ?? [],
    f.location || "",
  );
  const categories = host._optionList(
    host._settings?.categories ?? [],
    f.category || "",
  );
  const kind = host._formReadiness();
  const totalContents = host._formTotalContents();
  const totalLiters = host._formTotalLiters();
  const totalCalories = host._formTotalCalories();
  const contentsLabel = host._contentsUnitLabel(f.contents_unit || "unit");
  let qtyHint = "";
  if (totalContents != null && f.contents_unit) {
    qtyHint = `Total on hand: ${host._formatMeasureNumber(totalContents)} ${contentsLabel}`;
    if (totalLiters != null) {
      qtyHint += ` · ${host._formatMeasureNumber(totalLiters)} L`;
    }
    if (totalCalories != null) {
      qtyHint += ` · ${host._formatMeasureNumber(totalCalories)} kcal`;
    }
  }

  const write = host._canWrite();
  const dialogTitle = host._editing
    ? write
      ? host._t("dialog.edit_title")
      : host._t("dialog.edit_title")
    : host._t("dialog.add_title");

  return html`
    <hpu-modal
      open
      fullscreen-mobile
      heading=${dialogTitle}
      @hpu-close=${(e: CustomEvent<{ reason: string }>) => {
        // A stray click outside must not throw away what was typed.
        if (e.detail.reason === "backdrop") {
          e.preventDefault();
          return;
        }
        host._closeDialog();
      }}
    >
      <hpu-form
        @hpu-submit=${() => void host._save()}
        @hpu-invalid=${() => void host._save()}
      >
        <hpu-form-section heading="Details" plain>
          ${textField(host, "barcode", host._t("field.barcode"), {
            write,
            error: host._barcodeError,
            // In the input's own row, so they line up with the control even with an error below.
            end: write
              ? html`
                  ${host._mdButton(host._t("action.scan"), {
                    variant: "outlined",
                    disabled: host._scanning,
                    onClick: () => void host._scanBarcode(),
                  })}
                  ${host._mdButton(host._t("action.lookup"), {
                    variant: "outlined",
                    disabled: host._scanning || !(f.barcode || "").trim(),
                    onClick: () => void host._lookupBarcode(),
                  })}
                `
              : undefined,
          })}
          ${textField(host, "name", "Name", { write, required: write })}
          <div class="row2">
            ${selectField(host, 
              "location",
              "Location",
              locations.map((l) => ({ value: l, label: l })),
              { write, required: write, placeholder: "Select location", searchable: true },
            )}
            ${selectField(host, 
              "category",
              "Category",
              categories.map((c) => ({ value: c, label: c })),
              { write, required: write, placeholder: "Select category", searchable: true },
            )}
          </div>
          ${selectField(host, 
            "priority",
            host._t("field.priority"),
            PRIORITIES.map((p) => ({
              value: p,
              label: host._t(`priority.${p}`),
            })),
            { write, fallback: "important" },
          )}
          ${textField(host, "notes", host._t("field.notes"), { write })}
        </hpu-form-section>

        <hpu-form-section heading="Stock" plain>
          <div class="row3">
            ${textField(host, "quantity", "Quantity", {
              write,
              required: write,
              numeric: true,
              fallback: "1",
              hint: qtyHint,
            })}
            ${textField(host, "desired_quantity", "Desired quantity", {
              write,
              numeric: true,
              fallback: "0",
            })}
            ${selectField(host, 
              "unit",
              "Unit",
              STOCK_UNITS.map((u) => ({ value: u, label: ucfirst(u) })),
              { write, required: write, fallback: "piece" },
            )}
          </div>
          <div class="row2">
            ${textField(host, "contents_per_unit", "Contents per unit", {
              write,
              required:
                write &&
                (kind === "food" || kind === "water" || kind === "pet_food"),
              numeric: true,
              hint: "How much is in one bottle, can, or pack?",
            })}
            ${selectField(host, 
              "contents_unit",
              "Contents unit",
              CONTENTS_UNITS.map((u) => ({ value: u, label: ucfirst(u) })),
              {
                write,
                required:
                  write &&
                  (kind === "food" || kind === "water" || kind === "pet_food"),
                placeholder: "Select unit",
                hint: "Liter, milliliter, gram, or kilogram for one stock unit.",
              },
            )}
          </div>
          ${host._showCaloriesField()
            ? textField(host, 
                "calories_per_content",
                `Calories (kcal) per ${contentsLabel}`,
                {
                  write,
                  required: write && kind === "food",
                  numeric: true,
                  hint: `Calories per contents unit${
                    totalCalories != null
                      ? ` · Total calories on hand: ${host._formatMeasureNumber(totalCalories)} kcal`
                      : ""
                  }`,
                },
              )
            : nothing}
          ${kind === "none"
            ? html`<div class="field-hint">
                Category is not mapped to food, water or pet food — this item will not
                count toward readiness.
              </div>`
            : nothing}
        </hpu-form-section>

        <hpu-form-section heading="Dates" plain>
          ${textField(host, "expiry_date", "Expiry", { write, type: "date" })}
        </hpu-form-section>

        ${host._error
          ? html`<div class="error" role="alert">${host._error}</div>`
          : nothing}
      </hpu-form>
      <div slot="actions">
        ${host._mdButton(
          write ? host._t("action.cancel") : host._t("action.close"),
          {
            variant: "text",
            onClick: host._closeDialog,
          },
        )}
        ${write
          ? host._mdButton(host._t("action.save"), {
              variant: "filled",
              disabled: host._saving,
              onClick: () => void host._save(),
            })
          : nothing}
      </div>
    </hpu-modal>
  `;
}

export function textField(host: ReadyHomePanel, 
  key: string,
  label: string,
  o: {
    write: boolean;
    required?: boolean;
    type?: "text" | "date";
    /** Decimal number: decimal keyboard, and only digits and one separator are kept. */
    numeric?: boolean;
    hint?: string;
    error?: string;
    fallback?: string;
    /** Buttons for the input's `end` slot, beside the control. */
    end?: TemplateResult;
  },
) {
  return html`<hpu-input
    name=${key}
    label=${label}
    type=${o.type ?? "text"}
    inputmode=${o.numeric ? "decimal" : ""}
    hint=${o.hint ?? ""}
    error=${o.error ?? host._fieldErrors[key] ?? ""}
    ?required=${o.required ?? false}
    ?disabled=${!o.write}
    .value=${host._form[key] || o.fallback || ""}
    @hpu-input=${o.numeric ? numericInput(host, key) : host._onField(key)}
    >${o.end ? html`<span slot="end" class="field-end">${o.end}</span>` : nothing}</hpu-input
  >`;
}

/** Drops letters and other characters as they are typed, then stores the cleaned value. */
function numericInput(host: ReadyHomePanel, key: string) {
  const store = host._onField(key);
  return (e: CustomEvent<{ value: string }>) => {
    const clean = sanitizeDecimal(e.detail.value);
    if (clean !== e.detail.value) {
      (e.currentTarget as HTMLInputElement).value = clean;
    }
    store(new CustomEvent("hpu-input", { detail: { value: clean } }));
  };
}

export function selectField(host: ReadyHomePanel, 
  key: string,
  label: string,
  options: { value: string; label: string }[],
  o: {
    write: boolean;
    required?: boolean;
    placeholder?: string;
    hint?: string;
    fallback?: string;
    /** Type to filter: for lists the user grows, such as locations. */
    searchable?: boolean;
  },
) {
  return html`<hpu-select
    name=${key}
    label=${label}
    placeholder=${o.placeholder ?? ""}
    hint=${o.hint ?? ""}
    error=${host._fieldErrors[key] ?? ""}
    ?required=${o.required ?? false}
    ?disabled=${!o.write}
    ?native=${useNativeSelect({ phone: host._phone, options: options.length })}
    ?searchable=${(o.searchable ?? false) && useSearchableSelect({ phone: host._phone, options: options.length })}
    search-mode=${o.searchable ? "list" : nothing}
    .options=${options}
    .value=${host._form[key] || o.fallback || ""}
    @hpu-change=${host._onField(key)}
  ></hpu-select>`;
}
