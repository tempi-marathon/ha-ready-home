import { describe, expect, it } from "vitest";
import { inventoryActions } from "./inventory_actions";

describe("inventoryActions", () => {
  it("shows every action as a button on desktop", () => {
    expect(
      inventoryActions({ canWrite: true, phone: false, hasRestockList: false }),
    ).toEqual({
      buttons: ["scan", "add_from_template", "add_item"],
      menu: [],
    });
  });

  it("includes push restock on desktop when a restock list is set", () => {
    expect(
      inventoryActions({ canWrite: true, phone: false, hasRestockList: true })
        .buttons,
    ).toEqual(["scan", "add_from_template", "push_restock", "add_item"]);
  });

  it("keeps only Add item visible on phone layouts and moves the rest to the menu", () => {
    expect(
      inventoryActions({ canWrite: true, phone: true, hasRestockList: false }),
    ).toEqual({
      buttons: ["add_item"],
      menu: ["scan", "add_from_template"],
    });
  });

  it("adds push restock to the phone menu when a restock list is set", () => {
    expect(
      inventoryActions({ canWrite: true, phone: true, hasRestockList: true }).menu,
    ).toEqual(["scan", "add_from_template", "push_restock"]);
  });

  it("shows nothing to users who cannot change inventory", () => {
    for (const phone of [true, false]) {
      expect(
        inventoryActions({ canWrite: false, phone, hasRestockList: true }),
      ).toEqual({ buttons: [], menu: [] });
    }
  });
});
