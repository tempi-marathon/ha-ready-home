/**
 * The panel's destinations: what the header navigation offers (pure; no Home Assistant access).
 *
 * Later releases add pages by adding an entry here. A destination that does not exist is simply
 * not in the list, so nothing is rendered for it and a link to it is ignored.
 */

import { MDI_PACKAGE, MDI_VIEW_DASHBOARD } from "./panel_constants";

export type ViewId = "dashboard" | "inventory";

/** What decides whether a destination is shown. */
export interface NavContext {
  /** The active household is still being set up: no navigation at all. */
  pending: boolean;
  canWrite: boolean;
}

export interface Destination {
  id: ViewId;
  /** Localization key of the label (en and nl). */
  labelKey: string;
  /** mdi icon path. */
  icon: string;
  visible: (ctx: NavContext) => boolean;
}

export const DESTINATIONS: readonly Destination[] = [
  { id: "dashboard", labelKey: "nav.dashboard", icon: MDI_VIEW_DASHBOARD, visible: (ctx) => !ctx.pending },
  { id: "inventory", labelKey: "nav.inventory", icon: MDI_PACKAGE, visible: (ctx) => !ctx.pending },
];

/** The view a first visit, or an unusable remembered value, opens. */
export const DEFAULT_VIEW: ViewId = "dashboard";

export function visibleDestinations(ctx: NavContext): Destination[] {
  return DESTINATIONS.filter((d) => d.visible(ctx));
}

/** `id` as a destination id when it names a destination visible now, else null. */
export function asViewId(id: unknown, ctx: NavContext): ViewId | null {
  return typeof id === "string" ? (visibleDestinations(ctx).find((d) => d.id === id)?.id ?? null) : null;
}
