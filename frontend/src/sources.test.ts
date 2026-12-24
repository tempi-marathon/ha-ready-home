import { describe, expect, it } from "vitest";
import { SOURCE_ORGS, formatSources, sourceEntries } from "./sources";

describe("formatSources", () => {
  it("merges the ids of one organisation into one entry", () => {
    expect(formatSources(["S1", "S3"])).toBe("Denk Vooruit / Rijksoverheid (NL)");
    expect(formatSources(["S1", "S2", "S3", "S1"])).toBe("Denk Vooruit / Rijksoverheid (NL)");
  });

  it("reads 'Name (CC)' in one fixed order, whatever the order of the ids", () => {
    const want = "Denk Vooruit / Rijksoverheid (NL), Red Cross (NL), ready.gov (US)";
    expect(formatSources(["S1", "S3", "S4", "S9"])).toBe(want);
    expect(formatSources(["S9", "S4", "S3", "S1"])).toBe(want);
  });

  it("names the Norwegian directorate and the other single sources with their country", () => {
    expect(formatSources(["S13"])).toBe("DSB (NO)");
    expect(formatSources(["S12"])).toBe("MCF (SE)");
    expect(formatSources(["S8"])).toBe("IFAW (NL)");
    expect(formatSources(["S11"])).toBe("European Commission (EU)");
    expect(formatSources(["S1", "S3", "S4", "S9", "S13"])).toBe(
      "Denk Vooruit / Rijksoverheid (NL), Red Cross (NL), DSB (NO), ready.gov (US)",
    );
  });

  it("uses Dutch names where there is one", () => {
    expect(formatSources(["S4", "S11", "S9"], "nl")).toBe("Rode Kruis (NL), Europese Commissie (EU), ready.gov (US)");
    expect(formatSources(["S4"], "nl-NL")).toBe("Rode Kruis (NL)");
    expect(formatSources(["S4"], "de")).toBe("Red Cross (NL)");
  });

  it("leaves unknown ids out and gives an empty string for none", () => {
    expect(formatSources(["S99", "S9"])).toBe("ready.gov (US)");
    expect(formatSources(["S99"])).toBe("");
    expect(formatSources([])).toBe("");
    expect(sourceEntries([])).toEqual([]);
  });

  it("gives every organisation a two-letter code, and a unique id (the names guard in tests/ scans these files)", () => {
    const ids = SOURCE_ORGS.flatMap((o) => o.ids);
    expect(new Set(ids).size).toBe(ids.length);
    for (const org of SOURCE_ORGS) {
      expect(org.country).toMatch(/^[A-Z]{2}$/);
    }
  });

  // The ids every template item lists today (custom_components/ready_home/kit_templates.py).
  it("renders every distinct id set of the templates as one tidy line", () => {
    const sets: Record<string, string> = {
      "S1,S3,S4,S9": "Denk Vooruit / Rijksoverheid (NL), Red Cross (NL), ready.gov (US)",
      "S9": "ready.gov (US)",
      "S1,S3,S4,S9,S13": "Denk Vooruit / Rijksoverheid (NL), Red Cross (NL), DSB (NO), ready.gov (US)",
      "S1,S3,S4": "Denk Vooruit / Rijksoverheid (NL), Red Cross (NL)",
      "S1,S2,S3,S4": "Denk Vooruit / Rijksoverheid (NL), Red Cross (NL)",
      "S1,S3,S4,S12": "Denk Vooruit / Rijksoverheid (NL), Red Cross (NL), MCF (SE)",
      "S1,S2": "Denk Vooruit / Rijksoverheid (NL)",
      "S4": "Red Cross (NL)",
      "S2,S12": "Denk Vooruit / Rijksoverheid (NL), MCF (SE)",
      "S1,S12": "Denk Vooruit / Rijksoverheid (NL), MCF (SE)",
      "S9,S12": "MCF (SE), ready.gov (US)",
      "S12": "MCF (SE)",
      "S1,S3": "Denk Vooruit / Rijksoverheid (NL)",
      "S2,S9,S12": "Denk Vooruit / Rijksoverheid (NL), MCF (SE), ready.gov (US)",
      "S1,S3,S4,S8": "Denk Vooruit / Rijksoverheid (NL), Red Cross (NL), IFAW (NL)",
      "S8,S9": "IFAW (NL), ready.gov (US)",
      "S2,S8,S9": "Denk Vooruit / Rijksoverheid (NL), IFAW (NL), ready.gov (US)",
      "S8": "IFAW (NL)",
    };
    for (const [ids, line] of Object.entries(sets)) expect(formatSources(ids.split(","))).toBe(line);
  });
});
