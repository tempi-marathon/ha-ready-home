/**
 * Pure helpers for the notification centre: tolerant parsing of what the backend sends,
 * the scope filter, the unread count, sorting and the texts of the notification types.
 *
 * Condition notifications (expired, expiring, low stock, low readiness) carry a type and
 * a few numbers; their texts live in the panel's own strings. System notifications carry
 * their texts in both languages. Anything unknown renders as a safe generic message.
 */

import type { NotificationActionDto, NotificationDto, NotificationsPayload } from "./api";

export type Severity = "info" | "warning" | "critical";
export type Scope = "household" | "all";

export const SEVERITIES: readonly Severity[] = ["critical", "warning", "info"];
const RANK: Record<Severity, number> = { critical: 3, warning: 2, info: 1 };

/** Largest number shown on the bell; more is shown as "99+". */
export const BADGE_CAP = 99;

export const asSeverity = (value: unknown): Severity =>
  value === "critical" || value === "warning" || value === "info" ? value : "info";

/** Notifications from a list result or a push; anything malformed is dropped, never thrown on. */
export function parsePayload(raw: unknown): NotificationsPayload | null {
  const list = (raw as { notifications?: unknown } | null | undefined)?.notifications;
  if (!Array.isArray(list)) return null;
  const notifications: NotificationDto[] = [];
  for (const entry of list) {
    const n = entry as Partial<NotificationDto> | null;
    if (!n || typeof n.id !== "string" || typeof n.type !== "string") continue;
    notifications.push({
      id: n.id,
      type: n.type,
      kind: typeof n.kind === "string" ? n.kind : undefined,
      source: typeof n.source === "string" ? n.source : undefined,
      severity: asSeverity(n.severity),
      config_entry_id: typeof n.config_entry_id === "string" ? n.config_entry_id : null,
      household: typeof n.household === "string" ? n.household : null,
      created_at: typeof n.created_at === "string" ? n.created_at : undefined,
      updated_at: typeof n.updated_at === "string" ? n.updated_at : undefined,
      rev: typeof n.rev === "number" ? n.rev : undefined,
      params: n.params && typeof n.params === "object" ? n.params : {},
      actions: Array.isArray(n.actions)
        ? n.actions.filter((a): a is NotificationActionDto => !!a && typeof a === "object" && typeof (a as NotificationActionDto).kind === "string")
        : [],
      texts: n.texts && typeof n.texts === "object" ? n.texts : null,
      read: n.read === true,
      dismissed: n.dismissed === true,
    });
  }
  const unread = (raw as { unread_count?: unknown }).unread_count;
  const kinds = (raw as { supported_action_kinds?: unknown }).supported_action_kinds;
  return {
    notifications,
    unread_count: typeof unread === "number" ? unread : notifications.filter(isUnread).length,
    supported_action_kinds: Array.isArray(kinds) ? kinds.filter((k): k is string => typeof k === "string") : [],
  };
}

export const isUnread = (n: Pick<NotificationDto, "read" | "dismissed">): boolean => !n.read && !n.dismissed;

/** The notifications of a scope: system ones always, one household's, or every household's. */
export function inScope(
  list: readonly NotificationDto[],
  scope: Scope,
  activeHousehold: string | null,
): NotificationDto[] {
  return list.filter(
    (n) =>
      !n.dismissed &&
      (scope === "all" || n.config_entry_id === null || n.config_entry_id === activeHousehold),
  );
}

/** Severity first (critical, warning, info), then newest first. The sort is stable. */
export function sortNotifications(list: readonly NotificationDto[]): NotificationDto[] {
  const time = (n: NotificationDto) => Date.parse(n.updated_at ?? n.created_at ?? "") || 0;
  return [...list].sort(
    (a, b) => RANK[asSeverity(b.severity)] - RANK[asSeverity(a.severity)] || time(b) - time(a),
  );
}

export const unreadCount = (list: readonly NotificationDto[]): number => list.filter(isUnread).length;

/** The number on the bell: nothing for 0, the number up to 99, then "99+". */
export function badgeText(count: number): string {
  if (!(count > 0)) return "";
  return count > BADGE_CAP ? `${BADGE_CAP}+` : String(Math.floor(count));
}

/** Unread critical notifications in a scope: the Dashboard banner. */
export const criticalBanners = (list: readonly NotificationDto[], activeHousehold: string | null): NotificationDto[] =>
  sortNotifications(inScope(list, "household", activeHousehold).filter((n) => n.severity === "critical" && isUnread(n)));

/** A link the panel may open: https, or a path on this site. Anything else (javascript:, data:) is refused. */
export function safeHref(href: unknown): string | null {
  if (typeof href !== "string") return null;
  const value = href.trim();
  if (!value) return null;
  if (/^https:\/\/[^\s/]+/i.test(value)) return value;
  // A relative path: no scheme, not protocol-relative, no backslash tricks.
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return value;
  return null;
}

export const OPEN_STATUSES = ["expired", "urgent", "expiring_soon", "low_stock", "expiring"] as const;
export const OPEN_DIALOGS = ["readiness", "completeness"] as const;

export type ResolvedAction =
  | { kind: "open_inventory"; status: (typeof OPEN_STATUSES)[number]; labelKey: string; id: string }
  | { kind: "open_dialog"; dialog: (typeof OPEN_DIALOGS)[number]; labelKey: string; id: string }
  | { kind: "open_link"; href: string; labelKey: string; id: string };

const DEFAULT_LABEL: Record<ResolvedAction["kind"], string> = {
  open_inventory: "notifications.action.show_items",
  open_dialog: "notifications.action.show_readiness",
  open_link: "notifications.action.read_more",
};

/** The actions the panel can perform: the closed set with valid values. Unknown ones are skipped. */
export function resolveActions(actions: readonly NotificationActionDto[]): ResolvedAction[] {
  const out: ResolvedAction[] = [];
  actions.slice(0, 3).forEach((a, index) => {
    const id = typeof a.id === "string" && a.id ? a.id : `a${index}`;
    const labelKey = typeof a.label_key === "string" && a.label_key ? a.label_key : "";
    if (a.kind === "open_inventory" && (OPEN_STATUSES as readonly string[]).includes(a.status ?? "")) {
      out.push({ kind: "open_inventory", status: a.status as (typeof OPEN_STATUSES)[number], labelKey: labelKey || DEFAULT_LABEL.open_inventory, id });
    } else if (a.kind === "open_dialog" && (OPEN_DIALOGS as readonly string[]).includes(a.dialog ?? "")) {
      out.push({ kind: "open_dialog", dialog: a.dialog as (typeof OPEN_DIALOGS)[number], labelKey: labelKey || DEFAULT_LABEL.open_dialog, id });
    } else if (a.kind === "open_link") {
      const href = safeHref(a.href);
      if (href) out.push({ kind: "open_link", href, labelKey: labelKey || DEFAULT_LABEL.open_link, id });
    }
  });
  return out;
}

export interface NotificationText {
  title: string;
  /** Plain text lines, no markup. */
  lines: string[];
}

type T = (key: string, vars?: Record<string, string | number>) => string;

const num = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

const hours = (value: number): string => String(Math.round(value));

/** "one" or "other" for the plural forms of the item counts. */
export type Plural = (count: number) => "one" | "other";

/**
 * Title and lines for a notification. System notifications use the texts the server sent in
 * the user's language (English when that language is missing); condition notifications use the
 * panel's own strings. Missing numbers or an unknown type give a generic text, never an error.
 */
export function notificationText(n: NotificationDto, t: T, language: string, plural: Plural): NotificationText {
  const lang = language.toLowerCase().split("-")[0] ?? "en";
  const texts = n.texts;
  if (texts) {
    const title = texts.title?.[lang] || texts.title?.en || "";
    const body = texts.body?.[lang] ?? texts.body?.en ?? [];
    if (title || body.length) {
      return { title: title || t("notifications.type.whats_new.title"), lines: body.filter((l) => typeof l === "string" && l) };
    }
  }
  const p = n.params ?? {};
  const count = num(p.count);
  const countBody = (type: string): string[] =>
    count === null ? [] : [t(`notifications.type.${type}.body_${plural(count)}`, { count })];
  switch (n.type) {
    case "stock_expired":
      return { title: t("notifications.type.stock_expired.title"), lines: countBody("stock_expired") };
    case "stock_expiring": {
      const urgent = num(p.urgent_count);
      if (count !== null && urgent !== null && urgent > 0) {
        return {
          title: t("notifications.type.stock_expiring.title"),
          lines: [t(`notifications.type.stock_expiring.body_urgent_${plural(count)}`, { count, urgent })],
        };
      }
      return { title: t("notifications.type.stock_expiring.title"), lines: countBody("stock_expiring") };
    }
    case "stock_low":
      return { title: t("notifications.type.stock_low.title"), lines: countBody("stock_low") };
    case "readiness_low": {
      const duration = num(p.duration_hours);
      const supply = num(p.supply_hours);
      let line = t("notifications.type.readiness_low.body_generic");
      if (duration !== null) {
        if (p.tone === "bad") line = t("notifications.type.readiness_low.body_bad", { duration: hours(duration) });
        else if (supply !== null) line = t("notifications.type.readiness_low.body_warn", { hours: hours(supply), duration: hours(duration) });
      }
      return { title: t("notifications.type.readiness_low.title"), lines: [line] };
    }
    case "whats_new":
      return { title: t("notifications.type.whats_new.title"), lines: [] };
    case "migration_note":
      return { title: t("notifications.type.migration_note.title"), lines: [] };
    default:
      return { title: t("notifications.type.unknown.title"), lines: [] };
  }
}

/** Compact fingerprint of what is unread, to notice new arrivals between two pushes. */
export const unreadKeys = (list: readonly NotificationDto[]): Set<string> =>
  new Set(list.filter(isUnread).map((n) => `${n.id}#${n.rev ?? 0}`));

/** "2 hours ago" in the user's language; empty when the time is unknown. */
export function relativeTime(iso: string | undefined, now: number, language: string): string {
  const then = Date.parse(iso ?? "");
  if (!Number.isFinite(then)) return "";
  const seconds = Math.round((then - now) / 1000);
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  try {
    const fmt = new Intl.RelativeTimeFormat(language || "en", { numeric: "auto" });
    for (const [unit, size] of units) {
      if (Math.abs(seconds) >= size) return fmt.format(Math.round(seconds / size), unit);
    }
    return fmt.format(0, "minute");
  } catch {
    return "";
  }
}
