import { afterEach, describe, expect, it } from "vitest";
import { DEFAULT_PANEL_VIEW, migrateLegacyViewState, panelViewState } from "./view_state";

afterEach(() => {
  localStorage.clear();
});

describe("panel view state", () => {
  it("returns defaults when nothing is stored", () => {
    expect(panelViewState.load("entry")).toEqual(DEFAULT_PANEL_VIEW);
  });

  it("round-trips view state", () => {
    const state = {
      search: "rice",
      filterStatus: ["expired", "low_stock"],
      filterLocation: "Pantry",
      filterCategory: "Food",
      filterReadiness: "food",
      sort: "expiry" as const,
    };
    panelViewState.save("entry", state);
    expect(panelViewState.load("entry")).toEqual(state);
  });

  it("keeps each config entry separate", () => {
    panelViewState.save("a", { ...DEFAULT_PANEL_VIEW, search: "one" });
    panelViewState.save("b", { ...DEFAULT_PANEL_VIEW, search: "two" });
    expect(panelViewState.load("a").search).toBe("one");
    expect(panelViewState.load("b").search).toBe("two");
  });

  it("ignores invalid sort values but keeps valid fields", () => {
    localStorage.setItem(
      "ready_home.panel.view",
      JSON.stringify({ entry: { sort: "bogus", search: "x" } }),
    );
    expect(panelViewState.load("entry").sort).toBe("name");
    expect(panelViewState.load("entry").search).toBe("x");
  });

  it("falls back to defaults for corrupt stored data", () => {
    localStorage.setItem("ready_home.panel.view", "{not json");
    expect(panelViewState.load("entry")).toEqual(DEFAULT_PANEL_VIEW);
  });

  it("reads a single status saved before multi-select", () => {
    localStorage.setItem(
      "ready_home.panel.view",
      JSON.stringify({ a: { filterStatus: "expired" }, b: { filterStatus: "all" } }),
    );
    expect(panelViewState.load("a").filterStatus).toEqual(["expired"]);
    expect(panelViewState.load("b").filterStatus).toEqual([]);
  });
});

describe("moving the old shared view state", () => {
  it("gives it to the default household and removes the old key", () => {
    panelViewState.save("default", { ...DEFAULT_PANEL_VIEW, search: "old", sort: "quantity" });
    migrateLegacyViewState("home");
    expect(panelViewState.load("home")).toMatchObject({ search: "old", sort: "quantity" });
    expect(panelViewState.load("default")).toEqual(DEFAULT_PANEL_VIEW);
    expect(JSON.parse(localStorage.getItem("ready_home.panel.view")!)).not.toHaveProperty("default");
  });

  it("happens once: later runs change nothing", () => {
    panelViewState.save("default", { ...DEFAULT_PANEL_VIEW, search: "old" });
    migrateLegacyViewState("home");
    panelViewState.save("home", { ...DEFAULT_PANEL_VIEW, search: "newer" });
    migrateLegacyViewState("home");
    expect(panelViewState.load("home").search).toBe("newer");
  });

  it("does not overwrite a household that already has its own state", () => {
    panelViewState.save("default", { ...DEFAULT_PANEL_VIEW, search: "old" });
    panelViewState.save("home", { ...DEFAULT_PANEL_VIEW, search: "own" });
    migrateLegacyViewState("home");
    expect(panelViewState.load("home").search).toBe("own");
  });

  it("does nothing without old state or with unreadable storage", () => {
    migrateLegacyViewState("home");
    expect(localStorage.getItem("ready_home.panel.view")).toBeNull();
    localStorage.setItem("ready_home.panel.view", "not json");
    expect(() => migrateLegacyViewState("home")).not.toThrow();
  });
});
