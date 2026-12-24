/**
 * One URL hash per view: `#dashboard`, `#inventory`, `#inventory?status=expired`.
 *
 * Parsing and formatting are pure. {@link RouteController} moves between hashes with
 * `pushState`, so the browser's Back and Forward buttons work, and tells the panel when the
 * hash changes. Unknown views and statuses are ignored, never an error.
 */

import type { ViewId } from "./navigation";

/** Status values a link may carry (the Inventory status filter values). */
export const ROUTE_STATUSES = ["expired", "urgent", "expiring_soon", "low_stock", "expiring"] as const;
export type RouteStatus = (typeof ROUTE_STATUSES)[number];

export interface Route {
  view: ViewId;
  /** Applied once on arrival at the Inventory. */
  status?: RouteStatus;
}

/**
 * The route a hash names, or null when it names no view in `known`. An unknown status is
 * dropped and the view still opens; a status on any view but the Inventory is dropped too.
 */
export function parseHash(hash: string, known: readonly string[]): Route | null {
  const text = hash.replace(/^#/, "").trim();
  if (!text) return null;
  const [path = "", query = ""] = text.split("?", 2) as [string, string?];
  if (!known.includes(path)) return null;
  const view = path as ViewId;
  if (view !== "inventory") return { view };
  const status = new URLSearchParams(query).get("status");
  const valid = (ROUTE_STATUSES as readonly string[]).includes(status ?? "");
  return valid ? { view, status: status as RouteStatus } : { view };
}

export function formatRoute(route: Route): string {
  return route.view === "inventory" && route.status ? `#inventory?status=${route.status}` : `#${route.view}`;
}

export interface RouteEnv {
  location: Pick<Location, "hash" | "pathname" | "search">;
  history: Pick<History, "pushState" | "replaceState" | "state">;
  addEventListener: Window["addEventListener"];
  removeEventListener: Window["removeEventListener"];
}

/**
 * Keeps the URL hash and the panel in step.
 *
 * - `navigate` is a user action: a new history entry (not when the hash is already that).
 * - `replace` rewrites the hash without a history entry (apply a status once, then `#inventory`).
 * - Back and Forward arrive as `popstate`/`hashchange`: the panel is told once per change.
 * - Home Assistant's own sidebar entry for the panel goes to the bare path and drops the hash:
 *   the view in use stays and its hash is put back.
 */
export class RouteController {
  private _last: string;
  private _path = "";
  private _running = false;

  constructor(
    private readonly _env: RouteEnv,
    /** Called when the hash changed by anything other than this controller (Back, Forward, a link). */
    private readonly _onChange: (hash: string) => void,
    /** The hash of the view in use, to put back when Home Assistant drops it. */
    private readonly _currentHash: () => string,
  ) {
    this._last = _env.location.hash;
  }

  get hash(): string {
    return this._env.location.hash;
  }

  start(): void {
    if (this._running) return;
    this._running = true;
    this._last = this._env.location.hash;
    this._path = this._env.location.pathname;
    this._env.addEventListener("popstate", this._onPop);
    this._env.addEventListener("hashchange", this._onPop);
    this._env.addEventListener("location-changed", this._onHaNavigate);
  }

  stop(): void {
    if (!this._running) return;
    this._running = false;
    this._env.removeEventListener("popstate", this._onPop);
    this._env.removeEventListener("hashchange", this._onPop);
    this._env.removeEventListener("location-changed", this._onHaNavigate);
  }

  private _url(hash: string): string {
    return `${this._env.location.pathname}${this._env.location.search}${hash}`;
  }

  /** A user action: add a history entry, unless the URL already has this hash. */
  navigate(route: Route): void {
    const hash = formatRoute(route);
    if (hash === this._env.location.hash) {
      this._last = hash;
      return;
    }
    this._env.history.pushState(this._env.history.state, "", this._url(hash));
    this._last = hash;
  }

  /** Rewrite the hash without a history entry. */
  replace(route: Route): void {
    const hash = formatRoute(route);
    if (hash !== this._env.location.hash) {
      this._env.history.replaceState(this._env.history.state, "", this._url(hash));
    }
    this._last = hash;
  }

  /** `popstate` and `hashchange` both fire for a hash change: tell the panel once. */
  private _onPop = (): void => {
    const hash = this._env.location.hash;
    if (hash === this._last) return;
    this._last = hash;
    this._onChange(hash);
  };

  private _onHaNavigate = (): void => {
    // Home Assistant went to another page: not ours to touch.
    if (this._env.location.pathname !== this._path) return;
    if (this._env.location.hash) return this._onPop();
    const hash = this._currentHash();
    if (hash) this._env.history.replaceState(this._env.history.state, "", this._url(hash));
    this._last = hash;
  };
}
