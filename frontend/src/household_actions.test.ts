import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tempi-marathon/ha-panel-ui/components/confirm/confirm.js", async (original) => ({
  ...(await original<object>()),
  confirm: vi.fn(async () => true),
}));

import "./panel";
import { CABIN, HOME, createFake, mountWith, pickHousehold, settle } from "./household_test_utils";
import type { InventoryItemDto } from "./api";

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
});

type Actions = {
  _openAdd(): void;
  _openEdit(item: InventoryItemDto): void;
  _form: Record<string, string>;
  _save(): Promise<void>;
  _remove(item: InventoryItemDto): Promise<void>;
  _pushRestock(): Promise<void>;
  _applyTemplate(tpl: unknown): Promise<void>;
  updateComplete: Promise<boolean>;
};

const ITEM: InventoryItemDto = {
  id: "cabin1-1",
  name: "Torch",
  quantity: 1,
  desired_quantity: 1,
  unit: "piece",
  location: "Pantry",
  category: "Tools",
  priority: "important",
  expiry_date: null,
};

async function mountOnCabin() {
  const fake = createFake({ households: [HOME, CABIN] });
  const el = (await mountWith(fake.hass)) as unknown as Actions & HTMLElement;
  pickHousehold(el, "cabin1");
  await settle(el);
  const calls = () =>
    (fake.hass.callService as unknown as { mock: { calls: unknown[][] } }).mock.calls.map((c) => ({
      service: c[1],
      data: c[2] as Record<string, unknown>,
    }));
  return { fake, el, calls };
}

describe("every service call names the active household", () => {
  it("add_item", async () => {
    const { el, calls } = await mountOnCabin();
    el._openAdd();
    el._form = { ...el._form, name: "Torch", location: "Shed", category: "Tools", quantity: "1", desired_quantity: "1" };
    await el._save();
    expect(calls()).toEqual([
      expect.objectContaining({ service: "add_item", data: expect.objectContaining({ config_entry_id: "cabin1", name: "Torch" }) }),
    ]);
    el.remove();
  });

  it("update_item", async () => {
    const { el, calls } = await mountOnCabin();
    el._openEdit(ITEM);
    await el.updateComplete;
    await el._save();
    expect(calls()[0]).toMatchObject({
      service: "update_item",
      data: { config_entry_id: "cabin1", item_id: "cabin1-1" },
    });
    el.remove();
  });

  it("remove_item", async () => {
    const { el, calls } = await mountOnCabin();
    await el._remove(ITEM);
    expect(calls()).toEqual([
      { service: "remove_item", data: { item_id: "cabin1-1", config_entry_id: "cabin1" } },
    ]);
    el.remove();
  });

  it("push_restock_list", async () => {
    const { el, calls } = await mountOnCabin();
    await el._pushRestock();
    expect(calls()).toEqual([{ service: "push_restock_list", data: { config_entry_id: "cabin1" } }]);
    el.remove();
  });

  it("apply_kit_template", async () => {
    const { el, calls } = await mountOnCabin();
    await el._applyTemplate({
      id: "go_bag",
      items: [{ key: "radio", name: "Radio", quantity: 0, ignored: false }],
    });
    expect(calls()).toEqual([
      {
        service: "apply_kit_template",
        data: { template_id: "go_bag", item_names: ["Radio"], config_entry_id: "cabin1" },
      },
    ]);
    el.remove();
  });

  it("template websocket calls carry the household too", async () => {
    const { fake, el } = await mountOnCabin();
    await (el as unknown as { _openTemplates(): Promise<void> })._openTemplates();
    expect(fake.ofType("ready_home/kit_templates/list")).toEqual([
      { type: "ready_home/kit_templates/list", config_entry_id: "cabin1" },
    ]);
    el.remove();
  });
});
