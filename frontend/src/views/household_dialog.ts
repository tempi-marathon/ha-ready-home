/** Ready Home panel view. */

import {
  foodBreakdown,
  householdFromSettings,
  petFoodBreakdown,
  waterBreakdown,
} from "../household";
import { html } from "lit";
import type { ReadyHomePanel } from "../panel";
import { modalFocusAnchor } from "./modal_focus";
import { renderSettingsHelp } from "./settings_help";

export function renderHouseholdDialog(host: ReadyHomePanel, which: "water" | "food" | "pet_food") {
  const h = householdFromSettings(host._settings);
  const title = host._t(
    which === "water"
      ? "household.water_title"
      : which === "food"
        ? "household.food_title"
        : "household.pet_food_title",
  );
  return html`
    <hpu-modal
      class="household-dialog"
      open
      heading=${title}
      @hpu-close=${host._closeHousehold}
    >
      ${modalFocusAnchor()}
      ${!h
        ? which === "pet_food"
          ? html`<p class="field-hint">${host._t("household.not_configured")}</p>`
          : noPeopleHint(host)
        : which === "water"
          ? renderWaterTable(host, h)
          : which === "food"
            ? renderFoodTable(host, h)
            : renderPetFoodTable(host, h)}
      ${renderSettingsHelp(host, which)}
    </hpu-modal>
  `;
}

type Household = NonNullable<ReturnType<typeof householdFromSettings>>;
type Footer = { label: string; value: string };

/** A read-only table with optional total rows under it (library data table). */
function summaryTable(
  label: string,
  columns: { key: string; label: string; align?: "end" }[],
  rows: Record<string, string | number>[],
  footer: Footer[] = [],
) {
  return html`<hpu-data-table
    class="summary-table"
    label=${label}
    .columns=${columns}
    .rows=${rows}
    .footer=${footer}
  ></hpu-data-table>`;
}

/** Shown instead of an empty table when no age group has any people. */
function noPeopleHint(host: ReadyHomePanel) {
  return html`<p class="field-hint no-people-hint">${host._t("household.no_people")}</p>`;
}

function petName(p: { name: string; type?: string | null }) {
  return p.type ? `${p.name} (${p.type})` : p.name;
}

export function renderFoodTable(host: ReadyHomePanel, h: Household) {
  const f = foodBreakdown(h);
  const days = Math.round(f.days * 10) / 10;
  const people = f.rows.filter((r) => r.count > 0);
  if (people.length === 0) return noPeopleHint(host);
  return summaryTable(
    host._t("household.food_title"),
    [
      { key: "category", label: host._t("household.category") },
      { key: "count", label: host._t("household.count"), align: "end" },
      { key: "perPerson", label: host._t("household.per_person"), align: "end" },
      { key: "subtotal", label: host._t("household.subtotal"), align: "end" },
    ],
    people.map((r) => ({
      category: host._t(`household.${r.key}`),
      count: r.count,
      perPerson: host._formatAmount(r.caloriesPerPerson, "kcal"),
      subtotal: host._formatAmount(r.caloriesSubtotal, "kcal"),
    })),
    [
      { label: host._t("household.total_per_day"), value: host._formatAmount(f.dailyTotal, "kcal") },
      { label: host._t("household.total_period", { days }), value: host._formatAmount(f.periodTotal, "kcal") },
    ],
  );
}

export function renderPetFoodTable(host: ReadyHomePanel, h: Household) {
  const p = petFoodBreakdown(h);
  const days = Math.round(p.days * 10) / 10;
  return summaryTable(
    host._t("household.pet_food_title"),
    [
      { key: "pet", label: host._t("household.pet") },
      { key: "perDay", label: host._t("household.food_per_day"), align: "end" },
    ],
    p.rows.map((r) => ({
      pet: petName(r),
      perDay: host._formatAmount(r.foodPerDay, "g"),
    })),
    [
      { label: host._t("household.total_per_day"), value: host._formatAmount(p.dailyTotal, "g") },
      { label: host._t("household.pet_food_period", { days }), value: host._formatAmount(p.periodTotal, "g") },
    ],
  );
}

export function renderWaterTable(host: ReadyHomePanel, h: Household) {
  const w = waterBreakdown(h);
  const days = Math.round(w.days * 10) / 10;
  const totals: Footer[] = [
    { label: host._t("household.total_per_day"), value: host._formatAmount(w.dailyTotal, "L") },
    { label: host._t("household.total_period", { days }), value: host._formatAmount(w.periodTotal, "L") },
  ];
  const peopleRows = w.rows.filter((r) => r.count > 0);
  const people = peopleRows.length === 0
    ? noPeopleHint(host)
    : summaryTable(
    host._t("household.water_title"),
    [
      { key: "category", label: host._t("household.category") },
      { key: "count", label: host._t("household.count"), align: "end" },
      { key: "perPerson", label: host._t("household.per_person"), align: "end" },
      { key: "subtotal", label: host._t("household.subtotal"), align: "end" },
    ],
    peopleRows.map((r) => ({
      category: host._t(`household.${r.key}`),
      count: r.count,
      perPerson: host._formatAmount(r.waterPerPerson, "L"),
      subtotal: host._formatAmount(r.waterSubtotal, "L"),
    })),
    // The totals sit under the last table: the pets table when there are pets.
    w.pets.length > 0 ? [] : totals,
  );
  if (w.pets.length === 0) return people;
  return html`${people}${summaryTable(
    host._t("household.pet"),
    [
      { key: "pet", label: host._t("household.pet") },
      { key: "perDay", label: host._t("household.water_per_day"), align: "end" },
    ],
    w.pets.map((p) => ({
      pet: petName(p),
      perDay: host._formatAmount(p.waterPerDay, "L"),
    })),
    totals,
  )}`;
}
