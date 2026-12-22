import { describe, expect, it, vi, type Mock } from "vitest";
import {
  getActiveHousehold,
  getSettings,
  listHouseholds,
  listKitTemplates,
  parseHouseholds,
  setActiveHousehold,
  setKitTemplateItemsIgnored,
  subscribeHouseholds,
  listItems,
  lookupBarcode,
  subscribeInventory,
} from "./api";
import type { HomeAssistant } from "./types";

function mockHass(
  sendMessagePromise: Mock,
  subscribeMessage: Mock = vi.fn(),
): HomeAssistant {
  // Vitest 5 Mock types are not assignable to HA's generic connection methods.
  return {
    states: {},
    callService: vi.fn(),
    connection: {
      sendMessagePromise,
      subscribeMessage,
    },
    localize: (key: string) => key,
  } as HomeAssistant;
}

describe("api websocket payloads", () => {
  it("listItems sends ready_home/items/list", async () => {
    const send = vi.fn().mockResolvedValue({ items: [], assessment: {}, buckets: {} });
    await listItems(mockHass(send));
    expect(send).toHaveBeenCalledWith({ type: "ready_home/items/list" });
  });

  it("getSettings sends ready_home/settings", async () => {
    const send = vi.fn().mockResolvedValue({
      number_of_people: 2,
      duration_hours: 72,
      water_liters_per_person_per_day: 3,
      calories_per_person_per_day: 2000,
      locations: [],
      categories: [],
      food_categories: ["Food"],
      water_categories: ["Water"],
      expiring_days: 30,
      urgent_days: 7,
    });
    await getSettings(mockHass(send));
    expect(send).toHaveBeenCalledWith({ type: "ready_home/settings" });
  });

  it("subscribeInventory sends ready_home/subscribe", async () => {
    const unsub = vi.fn();
    const subscribe = vi.fn().mockResolvedValue(unsub);
    const callback = vi.fn();
    const result = await subscribeInventory(mockHass(vi.fn(), subscribe), callback);
    expect(subscribe).toHaveBeenCalledWith(callback, {
      type: "ready_home/subscribe",
    });
    expect(result).toBe(unsub);
  });

  it("lookupBarcode sends barcode and type", async () => {
    const send = vi.fn().mockResolvedValue({
      name: "Beans",
      brand: "Acme",
      contents_per_unit: 400,
      contents_unit: "gram",
      calories_per_100g: 100,
      calories_per_100ml: null,
      barcode: "123",
    });
    await lookupBarcode(mockHass(send), "123");
    expect(send).toHaveBeenCalledWith({
      type: "ready_home/barcode/lookup",
      barcode: "123",
    });
  });
});

describe("household id on requests", () => {
  it("adds config_entry_id when given and nothing when not", async () => {
    const send = vi.fn().mockResolvedValue({ templates: [] });
    const sub = vi.fn().mockResolvedValue(() => undefined);
    const hass = mockHass(send, sub);
    await listItems(hass, "e1");
    await getSettings(hass, "e1");
    await listKitTemplates(hass, "e1");
    await setKitTemplateItemsIgnored(hass, "go_bag", ["k"], true, "e1");
    await subscribeInventory(hass, () => undefined, "e1");
    expect(send.mock.calls.map((c) => c[0])).toEqual([
      { type: "ready_home/items/list", config_entry_id: "e1" },
      { type: "ready_home/settings", config_entry_id: "e1" },
      { type: "ready_home/kit_templates/list", config_entry_id: "e1" },
      {
        type: "ready_home/kit_templates/set_ignored",
        template_id: "go_bag",
        item_keys: ["k"],
        ignored: true,
        config_entry_id: "e1",
      },
    ]);
    expect(sub.mock.calls[0][1]).toEqual({ type: "ready_home/subscribe", config_entry_id: "e1" });
    await getSettings(hass, null);
    expect(send).toHaveBeenLastCalledWith({ type: "ready_home/settings" });
  });
});

describe("households", () => {
  it("lists households and ignores answers that are not a list", async () => {
    const good = vi.fn().mockResolvedValue({
      households: [{ config_entry_id: "a", name: "Home" }, { nope: true }],
    });
    expect(await listHouseholds(mockHass(good))).toEqual([{ config_entry_id: "a", name: "Home" }]);
    expect(await listHouseholds(mockHass(vi.fn().mockResolvedValue({ items: [] })))).toBeNull();
    expect(parseHouseholds(undefined)).toBeNull();
  });

  it("passes pushed lists on and drops other messages", async () => {
    let push: (m: unknown) => void = () => undefined;
    const sub = vi.fn().mockImplementation(async (cb) => {
      push = cb;
      return () => undefined;
    });
    const seen: unknown[] = [];
    await subscribeHouseholds(mockHass(vi.fn(), sub), (h) => seen.push(h));
    push({ households: [{ config_entry_id: "a", name: "Home" }] });
    push({ items: [] });
    expect(seen).toEqual([[{ config_entry_id: "a", name: "Home" }]]);
    expect(sub.mock.calls[0][1]).toEqual({ type: "ready_home/households/subscribe" });
  });

  it("reads the remembered household from the user data and never throws", async () => {
    const send = vi.fn().mockResolvedValue({ value: { household: "a" } });
    expect(await getActiveHousehold(mockHass(send))).toBe("a");
    expect(send).toHaveBeenCalledWith({ type: "frontend/get_user_data", key: "ready_home" });
    expect(await getActiveHousehold(mockHass(vi.fn().mockResolvedValue({ value: null })))).toBeNull();
    expect(await getActiveHousehold(mockHass(vi.fn().mockResolvedValue({ value: { household: 5 } })))).toBeNull();
    expect(await getActiveHousehold(mockHass(vi.fn().mockRejectedValue(new Error("x"))))).toBeNull();
  });

  it("writes the choice under the ready_home key and reports failure instead of throwing", async () => {
    const send = vi.fn().mockResolvedValue(null);
    expect(await setActiveHousehold(mockHass(send), "b")).toBe(true);
    expect(send).toHaveBeenCalledWith({
      type: "frontend/set_user_data",
      key: "ready_home",
      value: { household: "b" },
    });
    expect(await setActiveHousehold(mockHass(vi.fn().mockRejectedValue(new Error("x"))), "b")).toBe(false);
  });
});
