/** Ready Home panel view: the Dashboard (attention callouts, guidance and the stat cards). */

import { html, nothing, type TemplateResult } from "lit";
import "@tempi-marathon/ha-panel-ui/components/icon/icon.js";
import type { ReadyHomePanel } from "../panel";
import { classifyDashboard, type Callout, type DashboardModel } from "../dashboard";
import {
  MDI_CHECK_CIRCLE,
  MDI_CHEVRON_RIGHT,
  MDI_CLIPBOARD_CHECK,
  MDI_FOOD,
  MDI_INFORMATION,
  MDI_PAW,
  MDI_SHIELD_CHECK,
  MDI_WATER,
} from "../panel_constants";
import { pluralForm } from "../wizard";
import { renderCriticalBanners } from "./notification_center";
import { INTEGRATION_PATH } from "./settings_help";

/** "1 item" / "3 items" (en), "1 product" / "3 producten" (nl). */
export function countText(host: ReadyHomePanel, count: number): string {
  const form = pluralForm(count, host.hass?.locale?.language || host.hass?.language || "en");
  return host._t(`callout.count_${form}`, { count });
}

function calloutDays(host: ReadyHomePanel, callout: Callout): number | null {
  const s = host._settings;
  const days = callout.id === "urgent" ? s?.urgent_days : callout.id === "expiring_soon" ? s?.expiring_days : null;
  return typeof days === "number" && days > 0 ? days : null;
}

/** One callout: a labelled region with a single tap target that opens the filtered Inventory. */
function renderCallout(host: ReadyHomePanel, callout: Callout) {
  const label = host._t(`callout.${callout.id}`);
  const count = countText(host, callout.count);
  const days = calloutDays(host, callout);
  const more = callout.count - callout.names.length;
  return html`
    <section
      class="callout"
      data-callout=${callout.id}
      data-tone=${callout.tone}
      aria-label=${`${label}: ${count}`}
    >
      <button
        type="button"
        class="callout-link"
        aria-label=${host._t("callout.open", { label, count })}
        @click=${() => host._openCallout(callout)}
      >
        <hpu-icon class="callout-icon" .path=${callout.icon}></hpu-icon>
        <span class="callout-body">
          <span class="callout-title">
            <span class="callout-label">${label}</span>
            <span class="callout-count">${count}</span>
            ${days ? html`<span class="callout-days">${host._t("callout.within_days", { days })}</span>` : nothing}
          </span>
          <span class="callout-names"
            >${callout.names.join(", ")}${more > 0 ? ` ${host._t("callout.more", { count: more })}` : ""}</span
          >
        </span>
        <hpu-icon class="callout-chevron" .path=${MDI_CHEVRON_RIGHT}></hpu-icon>
      </button>
    </section>
  `;
}

/** A calm guidance card (not an alarm): icon, title, text and optional actions. */
function renderGuide(kind: string, icon: string, title: string, body: string, actions: TemplateResult | typeof nothing = nothing) {
  return html`
    <section class="guide" data-guide=${kind} aria-label=${title}>
      <hpu-icon class="guide-icon" .path=${icon}></hpu-icon>
      <div class="guide-body">
        <p class="guide-title">${title}</p>
        <p class="guide-text">${body}</p>
        ${actions === nothing ? nothing : html`<div class="guide-actions">${actions}</div>`}
      </div>
    </section>
  `;
}

function renderAttention(host: ReadyHomePanel, model: DashboardModel) {
  const canWrite = host._canWrite();
  switch (model.kind) {
    case "attention":
      return model.callouts.length
        ? html`<section class="attention" aria-labelledby="attention-title">
            <h2 id="attention-title" class="section-title">${host._t("dashboard.attention_title")}</h2>
            <div class="callouts">${model.callouts.map((c) => renderCallout(host, c))}</div>
          </section>`
        : nothing;
    case "all_clear":
      return renderGuide(
        "all_clear",
        MDI_CHECK_CIRCLE,
        host._t("dashboard.all_clear_title"),
        host._t("dashboard.all_clear_body"),
      );
    case "fresh_no_stock":
      return renderGuide(
        "fresh",
        MDI_INFORMATION,
        host._t("dashboard.fresh_title"),
        host._t("dashboard.fresh_body"),
        html`${canWrite
          ? host._mdButton(host._t("dashboard.add_items"), { variant: "filled", onClick: () => host._addItemsFromDashboard() })
          : nothing}
        ${host._mdButton(host._t("dashboard.open_inventory"), { variant: "outlined", onClick: () => host._openInventory() })}`,
      );
    case "empty_inventory":
      return renderGuide(
        "empty",
        MDI_INFORMATION,
        host._t("dashboard.empty_title"),
        host._t(canWrite ? "dashboard.empty_body" : "dashboard.empty_body_readonly"),
        canWrite
          ? html`${host._mdButton(host._t("dashboard.add_items"), { variant: "filled", onClick: () => host._addItemsFromDashboard() })}
            ${host._mdButton(host._t("action.add_from_template"), { variant: "outlined", onClick: () => host._addFromTemplateFromDashboard() })}`
          : nothing,
      );
    default:
      return nothing;
  }
}

/** The household's people and duration are not set (a skipped wizard): say why the cards show "—". */
function renderNeedsPeople(host: ReadyHomePanel) {
  return html`<p class="field-hint needs-people" role="note">
    ${host._t("dashboard.needs_people_body")}
    ${host._canWrite()
      ? html`<a class="settings-help-link" href=${INTEGRATION_PATH}>${host._t("dashboard.needs_people_link")}</a>`
      : html`${host._t("settings_help.admin_only")}`}
  </p>`;
}

/** The stat cards, unchanged from before the Dashboard existed. */
export function renderStatCards(host: ReadyHomePanel) {
  const a = host._assessment;
  const overall = a.overall_percent;
  const water = a.water_percent;
  const food = a.food_percent;
  const completeness = host._completenessPercent();
  const supply = a.supply_hours;
  const waterSupply = a.water_supply_hours;
  const foodSupply = a.food_supply_hours;
  // Pet food only shows when pets create a pet food target (older backends omit it).
  const petFoodTarget = a.pet_food_target;
  const hasPetFood = petFoodTarget != null && petFoodTarget > 0;
  const petFoodSupply = a.pet_food_supply_hours;
  return html`
    <hpu-grid class="stats" gap="3">
      <hpu-stat-card
        data-stat="readiness"
        label=${host._t("stat.readiness")}
        value=${host._pct(overall)}
        detail=${host._formatHours(supply)}
        detail-tone=${host._detailTone(supply) ?? nothing}
        tone=${host._cardTone(supply)}
        accent="start"
        .icon=${MDI_SHIELD_CHECK}
        clickable
        haspopup="dialog"
        accessible-label=${host._t("readiness.open")}
        @hpu-activate=${host._openReadiness}
      ></hpu-stat-card>
      <hpu-stat-card
        data-stat="water"
        label=${host._t("stat.water")}
        value=${host._formatAmount(a.water_on_hand, "L")}
        meta=${`${host._pct(water)} · ${host._formatAmount(a.water_target, "L")}`}
        detail=${host._formatHours(waterSupply)}
        detail-tone=${host._detailTone(waterSupply) ?? nothing}
        tone=${host._cardTone(waterSupply)}
        accent="start"
        .icon=${MDI_WATER}
        clickable
        haspopup="dialog"
        accessible-label=${host._t("household.open_water")}
        @hpu-activate=${() => host._openHousehold("water")}
      ></hpu-stat-card>
      <hpu-stat-card
        data-stat="food"
        label=${host._t("stat.food")}
        value=${host._formatAmount(a.food_on_hand, "kcal")}
        meta=${`${host._pct(food)} · ${host._formatAmount(a.food_target, "kcal")}`}
        detail=${host._formatHours(foodSupply)}
        detail-tone=${host._detailTone(foodSupply) ?? nothing}
        tone=${host._cardTone(foodSupply)}
        accent="start"
        .icon=${MDI_FOOD}
        clickable
        haspopup="dialog"
        accessible-label=${host._t("household.open_food")}
        @hpu-activate=${() => host._openHousehold("food")}
      ></hpu-stat-card>
      ${hasPetFood
        ? html`
            <hpu-stat-card
              data-stat="pet_food"
              label=${host._t("stat.pet_food")}
              value=${host._formatAmount(a.pet_food_on_hand, "g")}
              meta=${`${host._pct(a.pet_food_percent)} · ${host._formatAmount(petFoodTarget, "g")}`}
              detail=${host._formatHours(petFoodSupply)}
              detail-tone=${host._detailTone(petFoodSupply) ?? nothing}
              tone=${host._cardTone(petFoodSupply)}
              accent="start"
              .icon=${MDI_PAW}
              clickable
              haspopup="dialog"
              accessible-label=${host._t("household.open_pet_food")}
              @hpu-activate=${() => host._openHousehold("pet_food")}
            ></hpu-stat-card>
          `
        : nothing}
      ${completeness != null
        ? html`
            <hpu-stat-card
              data-stat="completeness"
              label=${host._t("stat.completeness")}
              value=${host._pct(completeness)}
              tone=${host._completenessTone(completeness)}
              accent="start"
              .icon=${MDI_CLIPBOARD_CHECK}
              clickable
              haspopup="dialog"
              accessible-label=${host._t("completeness.open")}
              @hpu-activate=${host._openCompleteness}
            ></hpu-stat-card>
          `
        : nothing}
    </hpu-grid>
  `;
}


/** The Dashboard: attention first, then the stat cards, then hints about what is unknown. */
export function renderDashboard(host: ReadyHomePanel) {
  const model = classifyDashboard({ pending: host._isPending(), snapshot: host._snapshot });
  return html`
    <div class="view dashboard" data-view="dashboard" data-state=${model.kind}>
      ${host._templateNotice ? html`<div class="field-hint" role="status">${host._templateNotice}</div>` : nothing}
      ${host._error ? html`<div class="error" role="alert">${host._error}</div>` : nothing}
      ${renderCriticalBanners(host)} ${renderAttention(host, model)} ${renderStatCards(host)}
      ${model.needsPeople ? renderNeedsPeople(host) : nothing}
    </div>
  `;
}
