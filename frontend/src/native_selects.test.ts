import { describe, expect, it } from "vitest";
import {
  NATIVE_BELOW_OPTIONS,
  useNativeSelect,
  useSearchableSelect,
  watchNativeSelects,
} from "./native_selects";

describe("native selects", () => {
  it("uses the browser select on a phone and for short lists", () => {
    expect(useNativeSelect({ touch: true, options: 50 })).toBe(true);
    expect(useNativeSelect({ touch: false, options: NATIVE_BELOW_OPTIONS - 1 })).toBe(true);
    expect(useNativeSelect({ touch: false, options: NATIVE_BELOW_OPTIONS })).toBe(false);
  });

  it("offers a search box only on a large screen with a long list", () => {
    expect(useSearchableSelect({ touch: false, options: 12 })).toBe(true);
    expect(useSearchableSelect({ touch: false, options: 3 })).toBe(false);
    expect(useSearchableSelect({ touch: true, options: 40 })).toBe(false);
  });

  it("flags the selects a library bar builds in its own shadow root, as they appear", async () => {
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" });
    const make = (n: number) => {
      const el = document.createElement("hpu-select") as HTMLElement & { options: unknown[]; native: boolean };
      el.options = Array.from({ length: n }, (_, i) => ({ value: String(i), label: String(i) }));
      el.native = false;
      return el;
    };
    const short = make(3);
    (short as unknown as { label: string }).label = "Location";
    root.append(short);
    let phone = false;
    const stop = watchNativeSelects(host, () => phone, (l) => (l === "Location" ? "All locations" : undefined));
    expect(short.native).toBe(true);
    // The empty choice is there, so the first option does not look chosen.
    expect((short as unknown as { placeholder: string }).placeholder).toBe("All locations");
    const long = make(30);
    root.append(long);
    await new Promise((r) => setTimeout(r, 0));
    expect(long.native).toBe(false);
    phone = true;
    stop();
    // A fresh watcher on a phone flags everything.
    const stop2 = watchNativeSelects(host, () => phone);
    expect(long.native).toBe(true);
    stop2();
  });
});
