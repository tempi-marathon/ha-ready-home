/** Ready Home panel view. */

import { foodBreakdown, householdFromSettings, petFoodBreakdown } from "../household";
import { html, nothing } from "lit";
import type { ReadyHomePanel } from "../panel";

export function renderHouseholdDialog(host: ReadyHomePanel, which: "food" | "pet_food") {
  const h = householdFromSettings(host._settings);
  const title = host._t(
    which === "food" ? "household.food_title" : "household.pet_food_title",
  );
  return html`
    <hpu-modal
      class="household-dialog"
      open
      heading=${title}
      @hpu-close=${host._closeHousehold}
    >
      ${!h
        ? html`<p class="field-hint">${host._t("household.not_configured")}</p>`
        : which === "food"
          ? renderFoodTable(host, h)
          : renderPetFoodTable(host, h)}
    </hpu-modal>
  `;
}

export function renderFoodTable(host: ReadyHomePanel, h: NonNullable<ReturnType<typeof householdFromSettings>>) {
  const f = foodBreakdown(h);
  const days = Math.round(f.days * 10) / 10;
  return html`
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>${host._t("household.category")}</th>
            <th>${host._t("household.count")}</th>
            <th>${host._t("household.per_person")}</th>
            <th>${host._t("household.subtotal")}</th>
          </tr>
        </thead>
        <tbody>
          ${f.rows.map(
            (r) => html`<tr>
              <td>${host._t(`household.${r.key}`)}</td>
              <td>${r.count}</td>
              <td>${host._formatAmount(r.caloriesPerPerson, "kcal")}</td>
              <td>${host._formatAmount(r.caloriesSubtotal, "kcal")}</td>
            </tr>`,
          )}
          <tr>
            <th colspan="3">${host._t("household.total_per_day")}</th>
            <td>${host._formatAmount(f.dailyTotal, "kcal")}</td>
          </tr>
          <tr>
            <th colspan="3">${host._t("household.total_period", { days })}</th>
            <td>${host._formatAmount(f.periodTotal, "kcal")}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

export function renderPetFoodTable(host: ReadyHomePanel, h: NonNullable<ReturnType<typeof householdFromSettings>>) {
  const p = petFoodBreakdown(h);
  const days = Math.round(p.days * 10) / 10;
  return html`
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>${host._t("household.pet")}</th>
            <th>${host._t("household.food_per_day")}</th>
          </tr>
        </thead>
        <tbody>
          ${p.rows.map(
            (r) => html`<tr>
              <td>${r.name}${r.type ? html` (${r.type})` : nothing}</td>
              <td>${host._formatAmount(r.foodPerDay, "g")}</td>
            </tr>`,
          )}
          <tr>
            <th>${host._t("household.total_per_day")}</th>
            <td>${host._formatAmount(p.dailyTotal, "g")}</td>
          </tr>
          <tr>
            <th>${host._t("household.pet_food_period", { days })}</th>
            <td>${host._formatAmount(p.periodTotal, "g")}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}
