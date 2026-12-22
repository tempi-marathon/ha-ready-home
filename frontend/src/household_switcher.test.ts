import { render } from "lit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderHouseholdSwitcher } from "./household_switcher";
import {
  CABIN,
  HOME,
  createFake,
  itemNames,
  mountWith,
  pickHousehold,
  settle,
  snapshotFor,
  switcherOf,
} from "./household_test_utils";
import { defaultHouseholdId, resolveActiveHousehold } from "./household_state";
import { panelViewState } from "./view_state";
import "./panel";

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
});

const t = (key: string, vars?: Record<string, string | number>) =>
  key === "switcher.option_unavailable"
    ? `${vars?.name} (not available)`
    : key === "settings_help.country_other"
      ? "Other"
      : key;

function draw(households = [HOME, CABIN], activeId: string | null = "home1") {
  const host = document.createElement("div");
  render(
    renderHouseholdSwitcher({ households, activeId, language: "en", t, onChange: () => undefined }),
    host,
  );
  return host;
}

describe("household switcher rendering", () => {
  it("renders nothing with one household", () => {
    expect(draw([HOME]).querySelector("hpu-select")).toBeNull();
    expect(draw([]).querySelector("hpu-select")).toBeNull();
  });

  it("lists every household with its country and marks the active one", () => {
    const select = draw().querySelector("hpu-select") as unknown as {
      options: { value: string; label: string }[];
      value: string;
    };
    expect(select.options).toEqual([
      { value: "home1", label: "Home · Netherlands" },
      { value: "cabin1", label: "Cabin · Germany" },
    ]);
    expect(select.value).toBe("home1");
  });

  it("names the country OTHER plainly and flags a household that is not loaded", () => {
    const select = draw([HOME, { ...CABIN, country: "OTHER", loaded: false }]).querySelector(
      "hpu-select",
    ) as unknown as { options: { label: string }[] };
    expect(select.options[1].label).toBe("Cabin (not available) · Other");
  });

  it("stays visible and usable when one of two households is setup pending", () => {
    for (const pendingFirst of [true, false]) {
      const list = pendingFirst
        ? [{ ...HOME, setup_pending: true }, CABIN]
        : [HOME, { ...CABIN, setup_pending: true }];
      for (const active of ["home1", "cabin1"]) {
        const host = draw(list, active);
        const select = host.querySelector("hpu-select");
        expect(select).not.toBeNull();
        expect(select!.hasAttribute("disabled")).toBe(false);
      }
    }
  });
});

describe("household state", () => {
  it("falls back from the current, to the saved, to the default household", () => {
    const list = [HOME, CABIN];
    expect(defaultHouseholdId(list)).toBe("home1");
    expect(resolveActiveHousehold(list, null)).toBe("home1");
    expect(resolveActiveHousehold(list, "cabin1")).toBe("cabin1");
    expect(resolveActiveHousehold(list, "gone")).toBe("home1");
    expect(resolveActiveHousehold(list, "cabin1", "home1")).toBe("home1");
    expect(resolveActiveHousehold(list, "cabin1", "gone")).toBe("cabin1");
    expect(resolveActiveHousehold([], "cabin1")).toBeNull();
  });
});

describe("panel with several households", () => {
  it("shows the default household first and writes nothing on a first visit", async () => {
    const fake = createFake({ households: [HOME, CABIN] });
    const el = await mountWith(fake.hass);
    expect(switcherOf(el)).not.toBeNull();
    expect(switcherOf(el)!.value).toBe("home1");
    expect(itemNames(el)).toEqual(["Item of home1"]);
    expect(fake.ofType("frontend/set_user_data")).toEqual([]);
    el.remove();
  });

  it("opens the household remembered for the user, read from the server", async () => {
    const fake = createFake({
      households: [HOME, CABIN],
      userData: { ready_home: { household: "cabin1" } },
    });
    const el = await mountWith(fake.hass);
    expect(fake.ofType("frontend/get_user_data")[0]).toMatchObject({ key: "ready_home" });
    expect(switcherOf(el)!.value).toBe("cabin1");
    expect(itemNames(el)).toEqual(["Item of cabin1"]);
    el.remove();
  });

  it("falls back to the default household for a saved id that no longer exists, without writing", async () => {
    const fake = createFake({
      households: [HOME, CABIN],
      userData: { ready_home: { household: "deleted" } },
    });
    const el = await mountWith(fake.hass);
    expect(switcherOf(el)!.value).toBe("home1");
    expect(fake.ofType("frontend/set_user_data")).toEqual([]);
    expect(fake.userData.ready_home).toEqual({ household: "deleted" });
    el.remove();
  });

  it("degrades to the default household when user data cannot be read", async () => {
    const fake = createFake({ households: [HOME, CABIN], failGetUserData: true });
    const el = await mountWith(fake.hass);
    expect(switcherOf(el)!.value).toBe("home1");
    expect(itemNames(el)).toEqual(["Item of home1"]);
    expect(fake.ofType("frontend/set_user_data")).toEqual([]);
    el.remove();
  });

  it("switches, remembers the choice on the server and shows only the other household's data", async () => {
    const fake = createFake({ households: [HOME, CABIN] });
    const el = await mountWith(fake.hass);
    pickHousehold(el, "cabin1");
    // The previous data is gone at once; nothing stale stays on screen.
    expect(itemNames(el)).toEqual([]);
    const started = Date.now();
    await settle(el);
    expect(Date.now() - started).toBeLessThan(2000);
    expect(itemNames(el)).toEqual(["Item of cabin1"]);
    expect(switcherOf(el)!.value).toBe("cabin1");
    expect(fake.ofType("frontend/set_user_data")).toEqual([
      { type: "frontend/set_user_data", key: "ready_home", value: { household: "cabin1" } },
    ]);
    // The old live subscription stopped.
    const [first, second] = fake.inventorySubs();
    expect(first.closed).toBe(true);
    expect(second.closed).toBe(false);
    el.remove();
  });

  it("a second device of the same user opens the chosen household; another user does not", async () => {
    const mine = createFake({ households: [HOME, CABIN] });
    const el = await mountWith(mine.hass);
    pickHousehold(el, "cabin1");
    await settle(el);
    el.remove();

    const otherDevice = createFake({ households: [HOME, CABIN], userData: mine.userData });
    const again = await mountWith(otherDevice.hass);
    expect(switcherOf(again)!.value).toBe("cabin1");
    again.remove();

    const otherUser = createFake({ households: [HOME, CABIN], userData: {} });
    const theirs = await mountWith(otherUser.hass);
    expect(switcherOf(theirs)!.value).toBe("home1");
    theirs.remove();
  });

  it("still switches when the choice cannot be saved", async () => {
    const fake = createFake({ households: [HOME, CABIN], failSetUserData: true });
    const el = await mountWith(fake.hass);
    pickHousehold(el, "cabin1");
    await settle(el);
    expect(itemNames(el)).toEqual(["Item of cabin1"]);
    expect(el.shadowRoot!.querySelector(".error")).toBeNull();
    el.remove();
  });

  it("ignores a late snapshot from the household that was switched away from", async () => {
    const fake = createFake({ households: [HOME, CABIN] });
    const el = await mountWith(fake.hass);
    const [old] = fake.inventorySubs();
    pickHousehold(el, "cabin1");
    await settle(el);
    old.cb(snapshotFor("home1", "Stale"));
    await settle(el);
    expect(itemNames(el)).toEqual(["Item of cabin1"]);
    el.remove();
  });

  it("sends the household id on every websocket request", async () => {
    const fake = createFake({ households: [HOME, CABIN] });
    const el = await mountWith(fake.hass);
    pickHousehold(el, "cabin1");
    await settle(el);
    const scoped = fake.sent.filter(
      (m) =>
        typeof m.type === "string" &&
        m.type.startsWith("ready_home/") &&
        !m.type.startsWith("ready_home/households/"),
    );
    expect(scoped.map((m) => [m.type, m.config_entry_id])).toEqual([
      ["ready_home/settings", "home1"],
      ["ready_home/subscribe", "home1"],
      ["ready_home/settings", "cabin1"],
      ["ready_home/subscribe", "cabin1"],
    ]);
    el.remove();
  });

  it("adds the switcher when a second household appears while the panel is open", async () => {
    const fake = createFake({ households: [HOME] });
    const el = await mountWith(fake.hass);
    expect(switcherOf(el)).toBeNull();
    fake.pushHouseholds([HOME, CABIN]);
    await settle(el);
    expect(switcherOf(el)!.options.map((o) => o.value)).toEqual(["home1", "cabin1"]);
    // Nothing reloaded: the active household keeps its subscription.
    expect(fake.inventorySubs()).toHaveLength(1);
    expect(fake.inventorySubs()[0].closed).toBe(false);
    el.remove();
  });

  it("shows a rename without reloading", async () => {
    const fake = createFake({ households: [HOME, CABIN] });
    const el = await mountWith(fake.hass);
    fake.pushHouseholds([HOME, { ...CABIN, name: "Lake house" }]);
    await settle(el);
    expect(switcherOf(el)!.options[1].label).toBe("Lake house · Germany");
    expect(fake.inventorySubs()).toHaveLength(1);
    el.remove();
  });

  it("falls back to the default household when the active one is removed, without writing", async () => {
    const fake = createFake({
      households: [HOME, CABIN],
      userData: { ready_home: { household: "cabin1" } },
    });
    const el = await mountWith(fake.hass);
    expect(switcherOf(el)!.value).toBe("cabin1");
    fake.pushHouseholds([HOME]);
    await settle(el);
    expect(switcherOf(el)).toBeNull();
    expect(el._activeId).toBe("home1");
    expect(itemNames(el)).toEqual(["Item of home1"]);
    expect(el.shadowRoot!.querySelector(".error")).toBeNull();
    expect(fake.ofType("frontend/set_user_data")).toEqual([]);
    expect(fake.userData.ready_home).toEqual({ household: "cabin1" });
    el.remove();
  });

  it("lets the user leave a setup pending household", async () => {
    const fake = createFake({
      households: [{ ...HOME, setup_pending: true }, CABIN],
      userData: { ready_home: { household: "home1" } },
    });
    const el = await mountWith(fake.hass);
    expect(switcherOf(el)!.value).toBe("home1");
    pickHousehold(el, "cabin1");
    await settle(el);
    expect(itemNames(el)).toEqual(["Item of cabin1"]);
    pickHousehold(el, "home1");
    await settle(el);
    expect(el._activeId).toBe("home1");
    el.remove();
  });

  it("stays usable when the chosen household cannot be loaded", async () => {
    const fake = createFake({
      households: [HOME, { ...CABIN, loaded: false }],
      failData: { cabin1: "Household not loaded" },
    });
    const el = await mountWith(fake.hass);
    pickHousehold(el, "cabin1");
    await settle(el);
    expect(el.shadowRoot!.querySelector(".error")?.textContent).toContain("not loaded");
    expect(switcherOf(el)).not.toBeNull();
    pickHousehold(el, "home1");
    await settle(el);
    expect(itemNames(el)).toEqual(["Item of home1"]);
    expect(el.shadowRoot!.querySelector(".error")).toBeNull();
    el.remove();
  });

  it("reloads the active household when it becomes loaded", async () => {
    const fake = createFake({ households: [HOME, { ...CABIN, loaded: false }] });
    const el = await mountWith(fake.hass);
    pickHousehold(el, "cabin1");
    await settle(el);
    const before = fake.inventorySubs().length;
    fake.pushHouseholds([HOME, CABIN]);
    await settle(el);
    expect(fake.inventorySubs().length).toBe(before + 1);
    el.remove();
  });
});

describe("view state per household", () => {
  it("keeps filters separate for each household", async () => {
    const fake = createFake({ households: [HOME, CABIN] });
    const el = await mountWith(fake.hass);
    const bar = () => el.shadowRoot!.querySelector("hpu-filter-bar") as unknown as { value: unknown };
    el.shadowRoot!.querySelector("hpu-filter-bar")!.dispatchEvent(
      new CustomEvent("hpu-filter-change", {
        detail: { value: { search: "rice", filters: {} } },
        bubbles: true,
      }),
    );
    await settle(el);
    pickHousehold(el, "cabin1");
    await settle(el);
    expect(bar().value).toEqual({ search: "", filters: {} });
    pickHousehold(el, "home1");
    await settle(el);
    expect(bar().value).toEqual({ search: "rice", filters: {} });
    el.remove();
  });

  it("moves the old shared state to the default household only", async () => {
    panelViewState.save("default", { ...panelViewState.load("x"), search: "legacy", sort: "expiry" });
    const fake = createFake({ households: [HOME, CABIN] });
    const el = await mountWith(fake.hass);
    expect(panelViewState.load("home1")).toMatchObject({ search: "legacy", sort: "expiry" });
    expect(panelViewState.load("cabin1").search).toBe("");
    expect(JSON.parse(localStorage.getItem("ready_home.panel.view")!)).not.toHaveProperty("default");
    el.remove();
  });

  it("is unaffected by an unreachable server user-data call", async () => {
    panelViewState.save("default", { ...panelViewState.load("x"), search: "legacy" });
    const fake = createFake({ households: [HOME], failGetUserData: true });
    const el = await mountWith(fake.hass);
    expect(panelViewState.load("home1").search).toBe("legacy");
    el.remove();
  });
});
