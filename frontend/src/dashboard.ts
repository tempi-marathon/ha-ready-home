/**
 * What the Dashboard shows, computed from the live snapshot (pure; no Home Assistant access).
 *
 * The attention callouts use the buckets the backend already sends with every snapshot, so the
 * numbers equal the rows of the Inventory status filter of the same name. Nothing here needs a
 * newer backend: a snapshot without `buckets` simply has no callouts.
 */

import type { InventoryItemDto, Snapshot } from "./api";
import { MDI_ALERT, MDI_ALERT_CIRCLE, MDI_CART, MDI_CLOCK_ALERT } from "./panel_constants";
import type { RouteStatus } from "./route";

export type CalloutId = "expired" | "urgent" | "expiring_soon" | "low_stock";
export type CalloutTone = "danger" | "warning" | "info";

export interface Callout {
  id: CalloutId;
  /** The Inventory status filter value this callout opens. */
  status: RouteStatus;
  tone: CalloutTone;
  /** icon path; the text label always says the same, so colour is never the only signal */
  icon: string;
  /** How many items are in the bucket (the full list, not just the names shown). */
  count: number;
  /** Up to {@link MAX_NAMES} item names, plain text. */
  names: string[];
}

export const MAX_NAMES = 3;

/** Fixed order: the most serious first. */
const ORDER: ReadonlyArray<{ id: CalloutId; tone: CalloutTone; icon: string; bucket: keyof Snapshot["buckets"] }> = [
  { id: "expired", tone: "danger", icon: MDI_ALERT_CIRCLE, bucket: "expired" },
  { id: "urgent", tone: "warning", icon: MDI_ALERT, bucket: "within_urgent" },
  { id: "expiring_soon", tone: "info", icon: MDI_CLOCK_ALERT, bucket: "within_expiring" },
  { id: "low_stock", tone: "info", icon: MDI_CART, bucket: "low_stock" },
];

/** True when at least one item has stock. */
export function hasAnyStock(items: readonly InventoryItemDto[] | undefined): boolean {
  return (items ?? []).some((i) => Number(i.quantity) > 0);
}

/**
 * One callout per non-empty bucket, in the fixed order. Low stock is withheld while no item
 * has any stock: every item that was never stocked counts as low by the sensor rule, which
 * would make a new household look like an emergency.
 */
export function buildCallouts(snapshot: Pick<Snapshot, "items" | "buckets"> | null | undefined): Callout[] {
  const buckets = snapshot?.buckets;
  if (!buckets) return [];
  const stocked = hasAnyStock(snapshot?.items);
  const out: Callout[] = [];
  for (const def of ORDER) {
    if (def.id === "low_stock" && !stocked) continue;
    const list = buckets[def.bucket] ?? [];
    if (!list.length) continue;
    out.push({
      id: def.id,
      status: def.id,
      tone: def.tone,
      icon: def.icon,
      count: list.length,
      names: list.slice(0, MAX_NAMES).map((i) => i.name),
    });
  }
  return out;
}

export type DashboardKind =
  /** setup is not finished: the wizard or the notice shows, not the Dashboard */
  | "pending"
  /** no snapshot yet */
  | "loading"
  /** no items at all: calls to action, no positive state */
  | "empty_inventory"
  /** items exist but none has stock (a new household after the wizard) */
  | "fresh_no_stock"
  /** stock, and every bucket is empty */
  | "all_clear"
  /** at least one callout */
  | "attention";

export interface DashboardModel {
  kind: DashboardKind;
  callouts: Callout[];
  /** People and duration are not set (a skipped wizard): readiness, water and food are unknown. */
  needsPeople: boolean;
}

export function classifyDashboard(opts: {
  pending: boolean;
  snapshot: Snapshot | null | undefined;
}): DashboardModel {
  const { snapshot } = opts;
  if (opts.pending) return { kind: "pending", callouts: [], needsPeople: false };
  if (!snapshot) return { kind: "loading", callouts: [], needsPeople: false };
  const needsPeople = snapshot.assessment?.needs_people_count === true;
  const callouts = buildCallouts(snapshot);
  const items = snapshot.items ?? [];
  if (!items.length) return { kind: "empty_inventory", callouts, needsPeople };
  if (!hasAnyStock(items) && !callouts.length) return { kind: "fresh_no_stock", callouts, needsPeople };
  if (callouts.length) return { kind: "attention", callouts, needsPeople };
  // Without the bucket lists (an older backend) nothing is known to be fine.
  return { kind: snapshot.buckets ? "all_clear" : "attention", callouts, needsPeople };
}
