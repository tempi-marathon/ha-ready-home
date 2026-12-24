import { describe, expect, it } from "vitest";
import { DESTINATIONS, asViewId, visibleDestinations } from "./navigation";
import { createPanelLocalize } from "./localize";

const ctx = (over: Partial<{ pending: boolean; canWrite: boolean }> = {}) => ({ pending: false, canWrite: true, ...over });

describe("destinations", () => {
  it("has exactly Dashboard and Inventory, in that order", () => {
    expect(DESTINATIONS.map((d) => d.id)).toEqual(["dashboard", "inventory"]);
    expect(visibleDestinations(ctx()).map((d) => d.id)).toEqual(["dashboard", "inventory"]);
  });

  it("shows both for read-only users", () => {
    expect(visibleDestinations(ctx({ canWrite: false })).map((d) => d.id)).toEqual(["dashboard", "inventory"]);
  });

  it("shows none for a household that is still being set up", () => {
    expect(visibleDestinations(ctx({ pending: true }))).toEqual([]);
  });

  it("has no entry for pages of later releases", () => {
    for (const later of ["plans", "settings", "notifications", "emergency"]) {
      expect(asViewId(later, ctx())).toBeNull();
    }
    expect(asViewId("inventory", ctx())).toBe("inventory");
    expect(asViewId("inventory", ctx({ pending: true }))).toBeNull();
    expect(asViewId(5, ctx())).toBeNull();
  });

  it("gives every destination an icon and an en and nl label", () => {
    for (const d of DESTINATIONS) {
      expect(d.icon.length).toBeGreaterThan(10);
      for (const language of ["en", "nl"]) {
        const t = createPanelLocalize(() => ({ language, locale: { language } }) as never);
        expect(t(d.labelKey)).not.toBe(d.labelKey);
      }
    }
  });
});
