import { describe, expect, it } from "vitest";
import parity from "../../tests/fixtures/bucket_parity.json";
import type { InventoryItemDto, Snapshot } from "./api";
import { buildCallouts, classifyDashboard, hasAnyStock } from "./dashboard";
import { filterAndSortItems } from "./inventory_view";

type FixtureItem = (typeof parity.cases)[number]["items"][number];

const dto = (i: FixtureItem): InventoryItemDto => ({
  id: i.id,
  name: i.name,
  quantity: i.quantity,
  desired_quantity: i.desired_quantity,
  unit: "piece",
  location: "",
  category: "",
  priority: "important",
  expiry_date: i.expiry_date,
});

function snapshotOf(c: (typeof parity.cases)[number]): Snapshot {
  const items = c.items.map(dto);
  const byId = (ids: string[]) => items.filter((i) => ids.includes(i.id));
  return {
    items,
    assessment: {},
    buckets: {
      expired: byId(c.expected.expired),
      within_urgent: byId(c.expected.within_urgent),
      within_expiring: byId(c.expected.within_expiring),
      low_stock: byId(c.expected.low_stock),
    },
  };
}

const EMPTY: Snapshot = {
  items: [],
  assessment: {},
  buckets: { expired: [], within_urgent: [], within_expiring: [], low_stock: [] },
};

const item = (id: string, over: Partial<InventoryItemDto> = {}): InventoryItemDto => ({
  id,
  name: `Item ${id}`,
  quantity: 1,
  desired_quantity: 1,
  unit: "piece",
  location: "",
  category: "",
  priority: "important",
  expiry_date: null,
  ...over,
});

describe("buildCallouts", () => {
  it("lists one callout per non-empty bucket in the fixed order", () => {
    const c = parity.cases.find((x) => x.name === "every bucket")!;
    const callouts = buildCallouts(snapshotOf(c));
    expect(callouts.map((x) => [x.id, x.count])).toEqual([
      ["expired", 1],
      ["urgent", 2],
      ["expiring_soon", 2],
      ["low_stock", 1],
    ]);
    expect(callouts.map((x) => x.tone)).toEqual(["danger", "warning", "info", "info"]);
    expect(callouts.map((x) => x.status)).toEqual(["expired", "urgent", "expiring_soon", "low_stock"]);
    expect(new Set(callouts.map((x) => x.icon)).size).toBe(4);
  });

  it("each callout count equals the rows of its status filter (fixtures)", () => {
    for (const c of parity.cases) {
      const snap = snapshotOf(c);
      for (const callout of buildCallouts(snap)) {
        const rows = filterAndSortItems(snap.items, snap.buckets, null, {
          search: "",
          filterStatus: callout.status,
          filterLocation: "",
          filterCategory: "",
          filterReadiness: "",
          sort: "name",
        });
        expect(rows.length, `${c.name}: ${callout.id}`).toBe(callout.count);
      }
    }
  });

  it("shows nothing when every bucket is empty", () => {
    const c = parity.cases.find((x) => x.name === "nothing needs attention")!;
    expect(buildCallouts(snapshotOf(c))).toEqual([]);
    expect(buildCallouts(EMPTY)).toEqual([]);
  });

  it("withholds low stock while no item has stock (a new household), but not expiry callouts", () => {
    const c = parity.cases.find((x) => x.name === "fresh household, nothing stocked")!;
    const snap = snapshotOf(c);
    expect(snap.buckets.low_stock).toHaveLength(2);
    expect(buildCallouts(snap)).toEqual([]);
    const expired = { ...snap, buckets: { ...snap.buckets, expired: [snap.items[0]!] } };
    expect(buildCallouts(expired).map((x) => x.id)).toEqual(["expired"]);
  });

  it("shows low stock as soon as one item has stock", () => {
    const stocked = item("s", { quantity: 3, desired_quantity: 3 });
    const low = item("l", { quantity: 0, desired_quantity: 4 });
    const snap: Snapshot = { ...EMPTY, items: [stocked, low], buckets: { ...EMPTY.buckets, low_stock: [low] } };
    expect(buildCallouts(snap).map((x) => x.id)).toEqual(["low_stock"]);
  });

  it("names at most three items and counts the whole bucket (300 items)", () => {
    const many = Array.from({ length: 300 }, (_, i) => item(`n${i}`, { expiry_date: "2020-01-01" }));
    const snap: Snapshot = { ...EMPTY, items: many, buckets: { ...EMPTY.buckets, expired: many } };
    const [callout] = buildCallouts(snap);
    expect(callout!.count).toBe(300);
    expect(callout!.names).toEqual(["Item n0", "Item n1", "Item n2"]);
  });

  it("degrades without bucket lists (an older backend) and without a snapshot", () => {
    expect(buildCallouts({ items: [item("a")] } as unknown as Snapshot)).toEqual([]);
    expect(buildCallouts(null)).toEqual([]);
    expect(buildCallouts({ items: [item("a")], buckets: { expired: [item("a")] } } as unknown as Snapshot).map((x) => x.id)).toEqual(["expired"]);
  });
});

describe("hasAnyStock", () => {
  it("is true when one item has a quantity above zero", () => {
    expect(hasAnyStock([item("a", { quantity: 0 }), item("b", { quantity: 0.5 })])).toBe(true);
    expect(hasAnyStock([item("a", { quantity: 0 })])).toBe(false);
    expect(hasAnyStock([])).toBe(false);
    expect(hasAnyStock(undefined)).toBe(false);
  });
});

describe("classifyDashboard", () => {
  const classify = (snapshot: Snapshot | null, pending = false) => classifyDashboard({ pending, snapshot });

  it("is pending whatever the snapshot says", () => {
    expect(classify(snapshotOf(parity.cases[0]!), true).kind).toBe("pending");
  });

  it("is loading until the snapshot arrives", () => {
    expect(classify(null).kind).toBe("loading");
  });

  it("is an empty inventory without items (no positive state)", () => {
    expect(classify(EMPTY).kind).toBe("empty_inventory");
  });

  it("is fresh after the wizard: items, none with stock", () => {
    const c = parity.cases.find((x) => x.name === "fresh household, nothing stocked")!;
    expect(classify(snapshotOf(c)).kind).toBe("fresh_no_stock");
  });

  it("is all clear with stock and empty buckets", () => {
    const c = parity.cases.find((x) => x.name === "nothing needs attention")!;
    expect(classify(snapshotOf(c)).kind).toBe("all_clear");
  });

  it("needs attention with a callout", () => {
    const model = classify(snapshotOf(parity.cases[0]!));
    expect(model.kind).toBe("attention");
    expect(model.callouts).toHaveLength(4);
  });

  it("does not claim all is well when the backend sent no bucket lists", () => {
    expect(classify({ items: [item("a")], assessment: {} } as unknown as Snapshot).kind).toBe("attention");
  });

  it("flags a skipped wizard (people unknown) next to the state", () => {
    const skipped = { ...EMPTY, assessment: { needs_people_count: true } };
    expect(classify(skipped)).toMatchObject({ kind: "empty_inventory", needsPeople: true });
    expect(classify(EMPTY).needsPeople).toBe(false);
  });
});
