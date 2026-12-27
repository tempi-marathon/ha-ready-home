/** Ready Home panel views: the notification centre (dialog on desktop, sheet on phones) and the critical banner. */

import { html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { repeat } from "lit/directives/repeat.js";
import "@tempi-marathon/ha-panel-ui/components/badge/badge.js";
import "@tempi-marathon/ha-panel-ui/components/callout/callout.js";
import "@tempi-marathon/ha-panel-ui/components/icon/icon.js";
import type { NotificationDto } from "../api";
import type { ReadyHomePanel } from "../panel";
import { MDI_ALERT_OCTAGON, MDI_BELL, MDI_CHECK_ALL, MDI_CLOSE } from "../panel_constants";
import {
  asSeverity,
  badgeText,
  criticalBanners,
  inScope,
  isUnread,
  notificationText,
  relativeTime,
  resolveActions,
  sortNotifications,
  unreadCount,
  type ResolvedAction,
  type Severity,
} from "../notifications_state";
import { pluralForm } from "../wizard";
import { modalFocusAnchor } from "./modal_focus";

/** The library's tones for our severities (the callout picks its icon and colours from the tone). */
const SEVERITY_TONE: Record<Severity, "danger" | "warning" | "info"> = {
  critical: "danger",
  warning: "warning",
  info: "info",
};

/** The bell in the header: global, with an unread badge and the count in its accessible name. */
export function renderBell(host: ReadyHomePanel) {
  if (host._notifSupported !== true) return nothing;
  const count = host._bellCount();
  const label = count > 0 ? host._t("notifications.bell_unread", { count }) : host._t("notifications.bell");
  return html`
    <button
      type="button"
      class="bell"
      data-notifications-bell
      aria-haspopup="dialog"
      aria-expanded=${host._centerOpen ? "true" : "false"}
      aria-label=${label}
      @click=${host._openNotifications}
    >
      <hpu-icon class="bell-icon" .path=${MDI_BELL}></hpu-icon>
      ${count > 0 ? html`<span class="bell-badge" data-bell-count aria-hidden="true">${badgeText(count)}</span>` : nothing}
    </button>
    <span class="sr-only" role="status" aria-live="polite" data-notifications-live>${host._liveMessage}</span>
  `;
}

function textOf(host: ReadyHomePanel, n: NotificationDto) {
  const language = host.hass?.locale?.language || host.hass?.language || "en";
  return notificationText(n, (k, v) => host._t(k, v), language, (c) => pluralForm(c, language));
}

function severityLabel(host: ReadyHomePanel, severity: Severity): string {
  return host._t(`notifications.severity.${severity}`);
}

function renderActionButton(host: ReadyHomePanel, n: NotificationDto, action: ResolvedAction) {
  const label = host._t(action.labelKey);
  // A label key from a newer backend has no string here: fall back to a generic label.
  const text = label === action.labelKey ? host._t("notifications.action.open") : label;
  if (action.kind === "open_link") {
    return html`<a
      class="nc-btn nc-action"
      data-action=${action.kind}
      href=${action.href}
      target="_blank"
      rel="noopener noreferrer"
      @click=${() => host._markNotificationRead(n)}
      >${text}<span class="sr-only"> ${host._t("notifications.opens_new_tab")}</span></a
    >`;
  }
  return html`<button
    type="button"
    class="nc-btn nc-action"
    data-action=${action.kind}
    @click=${() => host._runNotificationAction(n, action)}
  >
    ${text}
  </button>`;
}

/** Where a notification comes from: the household's name (all-households scope only) or "Ready Home" for system notifications. */
function originLabel(host: ReadyHomePanel, n: NotificationDto, showHousehold: boolean) {
  if (n.config_entry_id === null) return html`<span class="nc-origin" data-origin="system">${host._t("notifications.origin_system")}</span>`;
  return showHousehold && n.household ? html`<span class="nc-household" data-origin="household">${n.household}</span>` : nothing;
}

/**
 * Cards that were already in the list when the centre opened are not live regions (the list is not news).
 * A card that arrives while the centre is open keeps the callout's own role (alert for warning and
 * critical, status for info), so a new warning is announced once, when it appears.
 */
function liveFor(host: ReadyHomePanel, n: NotificationDto): "none" | undefined {
  return host._centerBaseline?.has(n.id) === false ? undefined : "none";
}

function renderItem(host: ReadyHomePanel, n: NotificationDto, showHousehold: boolean, now: number) {
  const severity = asSeverity(n.severity);
  const text = textOf(host, n);
  const unread = isUnread(n);
  const when = relativeTime(n.updated_at ?? n.created_at, now, host.hass?.locale?.language || host.hass?.language || "en");
  const actions = resolveActions(n.actions);
  return html`
    <li
      class="nc-item"
      data-notification=${n.id}
      data-type=${n.type}
      data-severity=${severity}
      data-unread=${unread ? "true" : "false"}
    >
      <hpu-callout
        class="nc-callout"
        tone=${SEVERITY_TONE[severity]}
        heading=${text.title}
        heading-level="3"
        ?muted=${!unread}
        accent
        live=${ifDefined(liveFor(host, n))}
      >
        <div slot="meta" class="nc-head">
          <span class="nc-severity">${severityLabel(host, severity)}</span>
          ${originLabel(host, n, showHousehold)}
          ${when ? html`<span class="nc-time">${when}</span>` : nothing}
          ${unread
            ? html`<hpu-badge class="nc-unread" data-unread-mark tone=${SEVERITY_TONE[severity]}>${host._t("notifications.unread")}</hpu-badge>`
            : nothing}
        </div>
        ${text.lines.map((line) => html`<p class="nc-line">${line}</p>`)}
        <div slot="actions" class="nc-actions">
          ${actions.map((a) => renderActionButton(host, n, a))}
          ${unread
            ? html`<button type="button" class="nc-btn" data-action="mark_read" @click=${() => host._markNotificationRead(n)}>
                ${host._t("notifications.mark_read")}
              </button>`
            : nothing}
          <button type="button" class="nc-btn nc-dismiss" data-action="dismiss" @click=${() => host._dismissNotification(n)}>
            ${host._t("notifications.dismiss")}
          </button>
        </div>
      </hpu-callout>
    </li>
  `;
}

/** The notification centre. The library's modal gives the focus trap, Escape and focus return. */
export function renderNotificationCenter(host: ReadyHomePanel) {
  const scope = host._notifScope;
  const visible = sortNotifications(inScope(host._notifications, scope, host._activeId));
  const unread = unreadCount(visible);
  const multiple = host._households.length >= 2;
  const now = Date.now();
  const scopeButton = (value: "household" | "all", label: string) => html`
    <button
      type="button"
      class="nc-scope-btn"
      data-scope=${value}
      aria-pressed=${scope === value ? "true" : "false"}
      @click=${() => host._setNotifScope(value)}
    >
      ${label}
    </button>
  `;
  return html`
    <hpu-modal
      class="notification-center"
      open
      fullscreen-mobile
      heading=${host._t("notifications.title")}
      @hpu-close=${host._closeNotifications}
    >
      ${modalFocusAnchor()}
      <div class="nc-toolbar">
        ${multiple
          ? html`<div class="nc-scope" role="group" aria-label=${host._t("notifications.scope_label")}>
              ${scopeButton("household", host._t("notifications.scope_household"))}
              ${scopeButton("all", host._t("notifications.scope_all"))}
            </div>`
          : nothing}
        <button
          type="button"
          class="nc-btn nc-mark-all"
          data-action="mark_all_read"
          ?disabled=${unread === 0}
          @click=${host._markAllNotificationsRead}
        >
          <hpu-icon .path=${MDI_CHECK_ALL}></hpu-icon>${host._t("notifications.mark_all_read")}
        </button>
      </div>
      ${visible.length
        ? html`<ul class="nc-list" aria-label=${host._t("notifications.title")}>
            ${repeat(visible, (n) => n.id, (n) => renderItem(host, n, scope === "all", now))}
          </ul>`
        : html`<div class="nc-empty" data-notifications-empty>
            <hpu-icon class="nc-empty-icon" .path=${MDI_BELL}></hpu-icon>
            <p class="nc-empty-title">${host._t("notifications.empty_title")}</p>
            <p class="nc-empty-body">${host._t("notifications.empty_body")}</p>
          </div>`}
    </hpu-modal>
  `;
}

/**
 * Unread critical notifications above the callouts. Nothing in this release produces them
 * (emergency mode will), so this is the minimal, tested renderer. A critical message is an alert:
 * screen readers announce it right away.
 */
export function renderCriticalBanners(host: ReadyHomePanel) {
  const banners = criticalBanners(host._notifications, host._activeId);
  if (!banners.length) return nothing;
  return html`
    <div class="critical-banners" data-critical-banner>
      ${banners.map((n) => {
        const text = textOf(host, n);
        const actions = resolveActions(n.actions);
        return html`
          <section class="critical-banner" role="alert" data-notification=${n.id} aria-label=${`${severityLabel(host, "critical")}: ${text.title}`}>
            <hpu-icon class="critical-icon" .path=${MDI_ALERT_OCTAGON}></hpu-icon>
            <div class="critical-body">
              <p class="critical-title"><span class="nc-severity">${severityLabel(host, "critical")}</span> ${text.title}</p>
              ${text.lines.map((line) => html`<p class="nc-line">${line}</p>`)}
              ${actions.length
                ? html`<div class="nc-actions">${actions.map((a) => renderActionButton(host, n, a))}</div>`
                : nothing}
            </div>
            <button
              type="button"
              class="critical-dismiss"
              aria-label=${host._t("notifications.dismiss")}
              @click=${() => host._dismissNotification(n)}
            >
              <hpu-icon .path=${MDI_CLOSE}></hpu-icon>
            </button>
          </section>
        `;
      })}
    </div>
  `;
}
