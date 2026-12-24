import { describe, expect, it, vi } from "vitest";
import { MAX_SEEN, PrefsStore, mergePrefs, parseUserPrefs } from "./prefs";
import type { HomeAssistant } from "./types";

/** A fake user-data store with Home Assistant's semantics: set REPLACES the whole value. */
function server(initial: unknown, opts: { failGet?: boolean; failSet?: boolean } = {}) {
  let stored: unknown = initial;
  const sent: Array<Record<string, unknown>> = [];
  const send = vi.fn(async (msg: { type: string; key: string; value?: unknown }) => {
    sent.push(msg);
    if (msg.type === "frontend/get_user_data") {
      if (opts.failGet) throw new Error("get failed");
      return { value: stored };
    }
    if (opts.failSet) throw new Error("set failed");
    stored = msg.value;
    return null;
  });
  const hass = { connection: { sendMessagePromise: send } } as unknown as HomeAssistant;
  return {
    hass,
    send,
    sets: () => sent.filter((m) => m.type === "frontend/set_user_data"),
    get stored() {
      return stored;
    },
    set stored(v: unknown) {
      stored = v;
    },
  };
}

const store = (s: ReturnType<typeof server>) => new PrefsStore(() => s.hass);

describe("parseUserPrefs", () => {
  it("reads the old value format ({ household } only) and the new ones", () => {
    expect(parseUserPrefs({ household: "a" })).toEqual({ household: "a", seen: [], view: null });
    expect(parseUserPrefs({ household: "a", seen: ["p", "q", "p", 3, ""], view: "inventory" })).toEqual({
      household: "a",
      seen: ["p", "q"],
      view: "inventory",
    });
    expect(parseUserPrefs({ seen: ["p"] })).toEqual({ household: null, seen: ["p"], view: null });
  });

  it("ignores anything unusable", () => {
    for (const junk of [null, undefined, "x", 4, [], { household: 5, seen: "p", view: 7 }]) {
      expect(parseUserPrefs(junk)).toEqual({ household: null, seen: [], view: null });
    }
    for (const view of ["", "Inventory", "../x", "a b", "x".repeat(40)]) {
      expect(parseUserPrefs({ view }).view).toBeNull();
    }
  });

  it("never reads more than 50 seen ids", () => {
    const many = Array.from({ length: 80 }, (_, i) => `id${i}`);
    expect(parseUserPrefs({ seen: many }).seen).toHaveLength(MAX_SEEN);
  });
});

describe("mergePrefs", () => {
  it("keeps unknown fields and changes only what was asked", () => {
    expect(mergePrefs({ household: "a", seen: ["p"], view: "inventory", later: { x: 1 } }, { view: "dashboard" })).toEqual({
      household: "a",
      seen: ["p"],
      view: "dashboard",
      later: { x: 1 },
    });
  });

  it("removes household or view with null and can store seen without a household", () => {
    expect(mergePrefs({ household: "a", seen: [], view: "inventory" }, { household: null })).toEqual({
      seen: [],
      view: "inventory",
    });
    expect(mergePrefs({ household: "a", seen: [], view: "inventory" }, { view: null })).toEqual({
      household: "a",
      seen: [],
    });
    expect(mergePrefs(null, { seen: ["p"] })).toEqual({ seen: ["p"] });
  });

  it("always has a seen list and caps it at 50", () => {
    expect(mergePrefs({ household: "a" }, { view: "dashboard" })).toEqual({ household: "a", seen: [], view: "dashboard" });
    const many = Array.from({ length: 80 }, (_, i) => `id${i}`);
    expect((mergePrefs({}, { seen: many }).seen as string[]).length).toBe(MAX_SEEN);
  });
});

describe("PrefsStore", () => {
  it("reads the stored value under the ready_home key and never throws", async () => {
    const s = server({ household: "a", view: "inventory" });
    expect(await store(s).load()).toEqual({ household: "a", seen: [], view: "inventory" });
    expect(s.send).toHaveBeenCalledWith({ type: "frontend/get_user_data", key: "ready_home" });
    expect(await store(server(null)).load()).toEqual({ household: null, seen: [], view: null });
    expect(await store(server({}, { failGet: true })).load()).toEqual({ household: null, seen: [], view: null });
  });

  it("household switch keeps the view; view change keeps household and seen (both orders)", async () => {
    const a = server({ household: "a", seen: ["p"], view: "inventory" });
    await store(a).save({ household: "b", seen: ["p"] });
    expect(a.stored).toEqual({ household: "b", seen: ["p"], view: "inventory" });
    await store(a).save({ view: "dashboard" });
    expect(a.stored).toEqual({ household: "b", seen: ["p"], view: "dashboard" });

    const b = server({ household: "a", seen: ["p"] });
    await store(b).save({ view: "inventory" });
    await store(b).save({ household: "c", seen: ["p", "q"] });
    expect(b.stored).toEqual({ household: "c", seen: ["p", "q"], view: "inventory" });
  });

  it("keeps fields it does not know, and one panel instance does not need a fresh load per write", async () => {
    const s = server({ household: "a", seen: [], future: [1, 2], view: "inventory" });
    const p = store(s);
    await p.load();
    await p.save({ view: "dashboard" });
    await p.save({ household: "b" });
    expect(s.stored).toEqual({ household: "b", seen: [], future: [1, 2], view: "dashboard" });
  });

  it("does not overwrite a change made on another device in the meantime", async () => {
    const s = server({ household: "a", seen: [], view: "dashboard" });
    const p = store(s);
    await p.load();
    s.stored = { household: "z", seen: ["x"], view: "dashboard" }; // another device
    await p.save({ view: "inventory" });
    expect(s.stored).toEqual({ household: "z", seen: ["x"], view: "inventory" });
  });

  it("writes in the order it was asked when saves overlap", async () => {
    const s = server({ household: "a", seen: [] });
    const p = store(s);
    await Promise.all([p.save({ view: "inventory" }), p.save({ household: "b" }), p.save({ view: "dashboard" })]);
    expect(s.stored).toEqual({ household: "b", seen: [], view: "dashboard" });
  });

  it("writes nothing when nothing changes", async () => {
    const s = server({ household: "a", seen: ["p"], view: "inventory" });
    const p = store(s);
    expect(await p.save({ view: "inventory" })).toBe(true);
    expect(await p.save({ household: "a", seen: ["p"] })).toBe(true);
    expect(s.sets()).toHaveLength(0);
  });

  it("writes nothing on load", async () => {
    const s = server({ household: "a", seen: [] });
    await store(s).load();
    expect(s.sets()).toHaveLength(0);
  });

  it("stays silent on failure and does not write when the stored value cannot be read", async () => {
    const failSet = server({ household: "a" }, { failSet: true });
    expect(await store(failSet).save({ view: "inventory" })).toBe(false);
    const failGet = server({ household: "a", view: "inventory" }, { failGet: true });
    expect(await store(failGet).save({ household: "b" })).toBe(false);
    expect(failGet.sets()).toHaveLength(0);
  });

  it("stores the household choice in the shape older panels read", async () => {
    const s = server(null);
    expect(await store(s).save({ household: "b" })).toBe(true);
    expect(s.sets()[0]).toEqual({ type: "frontend/set_user_data", key: "ready_home", value: { household: "b", seen: [] } });
    await store(s).save({ household: "b", seen: ["p1", "p2"] });
    expect(s.stored).toEqual({ household: "b", seen: ["p1", "p2"] });
    await store(s).save({ household: null, seen: ["p"] });
    expect(s.stored).toEqual({ seen: ["p"] });
  });

  it("never stores more than 50 seen ids", async () => {
    const s = server(null);
    await store(s).save({ household: "b", seen: Array.from({ length: 80 }, (_, i) => `id${i}`) });
    expect((s.stored as { seen: string[] }).seen).toHaveLength(MAX_SEEN);
  });

  it("an old panel that writes only { household, seen } drops the view, which then falls back to nothing", async () => {
    const s = server({ household: "a", seen: [], view: "inventory" });
    s.stored = { household: "b", seen: [] }; // what an old panel does
    expect((await store(s).load()).view).toBeNull();
  });
});
