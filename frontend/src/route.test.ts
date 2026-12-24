import { describe, expect, it, vi } from "vitest";
import { RouteController, formatRoute, parseHash, type RouteEnv } from "./route";

const KNOWN = ["dashboard", "inventory"];

describe("parseHash", () => {
  it.each([
    ["#dashboard", { view: "dashboard" }],
    ["#inventory", { view: "inventory" }],
    ["#inventory?status=expired", { view: "inventory", status: "expired" }],
    ["#inventory?status=urgent", { view: "inventory", status: "urgent" }],
    ["#inventory?status=expiring_soon", { view: "inventory", status: "expiring_soon" }],
    ["#inventory?status=low_stock", { view: "inventory", status: "low_stock" }],
    ["#inventory?status=expiring", { view: "inventory", status: "expiring" }],
    ["inventory", { view: "inventory" }],
    ["#inventory?status=nonsense", { view: "inventory" }],
    ["#inventory?status=", { view: "inventory" }],
    ["#inventory?other=1&status=expired", { view: "inventory", status: "expired" }],
    ["#dashboard?status=expired", { view: "dashboard" }],
  ])("%s", (hash, expected) => {
    expect(parseHash(hash, KNOWN)).toEqual(expected);
  });

  it.each(["", "#", "#plans", "#settings?x=1", "#Inventory", "#/inventory", "#inventory/extra", "#<script>", "#%00", "#__proto__"])(
    "ignores %j",
    (hash) => {
      expect(parseHash(hash, KNOWN)).toBeNull();
    },
  );

  it("only knows the views it is given (a pending household has none)", () => {
    expect(parseHash("#inventory", [])).toBeNull();
  });

  it("formats what it parses", () => {
    for (const hash of ["#dashboard", "#inventory", "#inventory?status=expired", "#inventory?status=expiring_soon"]) {
      expect(formatRoute(parseHash(hash, KNOWN)!)).toBe(hash);
    }
    expect(formatRoute({ view: "dashboard", status: "expired" })).toBe("#dashboard");
  });
});

/** A tiny history: entries, an index, and the events a browser fires. */
function fakeBrowser(path = "/ready_home", hash = "") {
  const entries = [{ path, hash }];
  let index = 0;
  const listeners = new Map<string, Set<() => void>>();
  const fire = (type: string) => listeners.get(type)?.forEach((fn) => fn());
  const env = {
    get location() {
      return { pathname: entries[index]!.path, hash: entries[index]!.hash, search: "" };
    },
    history: {
      state: null,
      pushState: vi.fn((_s: unknown, _t: string, url: string) => {
        const [p, h = ""] = url.split("#");
        entries.splice(index + 1);
        entries.push({ path: p!, hash: h ? `#${h}` : "" });
        index++;
      }),
      replaceState: vi.fn((_s: unknown, _t: string, url: string) => {
        const [p, h = ""] = url.split("#");
        entries[index] = { path: p!, hash: h ? `#${h}` : "" };
      }),
    },
    addEventListener: (type: string, fn: () => void) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    removeEventListener: (type: string, fn: () => void) => listeners.get(type)?.delete(fn),
  } as unknown as RouteEnv;
  return {
    env,
    entries,
    back() {
      index--;
      fire("popstate");
      fire("hashchange");
    },
    forward() {
      index++;
      fire("popstate");
      fire("hashchange");
    },
    haNavigate(path: string) {
      entries.splice(index + 1);
      entries.push({ path, hash: "" });
      index++;
      fire("location-changed");
    },
    listenerCount: () => [...listeners.values()].reduce((n, s) => n + s.size, 0),
  };
}

describe("RouteController", () => {
  it("adds one history entry per user navigation and Back and Forward report the hash once", () => {
    const b = fakeBrowser();
    const seen: string[] = [];
    const c = new RouteController(b.env, (h) => seen.push(h), () => "#dashboard");
    c.start();
    c.navigate({ view: "dashboard" });
    c.navigate({ view: "inventory" });
    expect(b.entries.map((e) => e.hash)).toEqual(["", "#dashboard", "#inventory"]);
    expect(seen).toEqual([]);
    b.back();
    expect(seen).toEqual(["#dashboard"]);
    b.forward();
    expect(seen).toEqual(["#dashboard", "#inventory"]);
  });

  it("does not add an entry for the hash that is already there", () => {
    const b = fakeBrowser("/ready_home", "#inventory");
    const c = new RouteController(b.env, () => undefined, () => "#inventory");
    c.start();
    c.navigate({ view: "inventory" });
    expect(b.env.history.pushState).not.toHaveBeenCalled();
  });

  it("replaces the hash without a new entry (apply a status once)", () => {
    const b = fakeBrowser();
    const c = new RouteController(b.env, () => undefined, () => "");
    c.start();
    c.navigate({ view: "dashboard" });
    c.navigate({ view: "inventory", status: "expired" });
    c.replace({ view: "inventory" });
    expect(b.entries.map((e) => e.hash)).toEqual(["", "#dashboard", "#inventory"]);
  });

  it("puts the hash back when Home Assistant's own link to the panel drops it, and leaves other pages alone", () => {
    const b = fakeBrowser("/ready_home", "#inventory");
    const c = new RouteController(b.env, () => undefined, () => "#inventory");
    c.start();
    expect(b.listenerCount()).toBe(3);
    // The sidebar entry of the panel: same path, no hash.
    b.haNavigate("/ready_home");
    expect(b.entries.at(-1)).toEqual({ path: "/ready_home", hash: "#inventory" });
    // Another page: not touched.
    b.haNavigate("/config");
    expect(b.entries.at(-1)).toEqual({ path: "/config", hash: "" });
  });

  it("stops listening", () => {
    const b = fakeBrowser();
    const seen: string[] = [];
    const c = new RouteController(b.env, (h) => seen.push(h), () => "");
    c.start();
    c.stop();
    expect(b.listenerCount()).toBe(0);
    c.navigate({ view: "inventory" });
    b.back();
    expect(seen).toEqual([]);
  });
});
