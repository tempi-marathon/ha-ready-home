/**
 * The public sources behind the template items, as the "Listed by" line shows them.
 *
 * The server sends stable source ids per item (S1, S3, ...; see docs/09). Several ids can belong
 * to one organisation, and an organisation is shown once: "Name (CC)" with its two-letter country
 * code, always in the same order, so every item reads the same way.
 */

export interface SourceOrg {
  key: string;
  /** Display name per language; `en` is the fallback. */
  names: { en: string; nl?: string };
  /** Two-letter country code (`EU` for the European Union). */
  country: string;
  /** Source ids (docs/09) that belong to this organisation. */
  ids: readonly string[];
}

/** Display order: Dutch sources first, then the EU, then other countries by country code. */
export const SOURCE_ORGS: readonly SourceOrg[] = [
  { key: "nl-government", names: { en: "Denk Vooruit / Rijksoverheid" }, country: "NL", ids: ["S1", "S2", "S3"] },
  { key: "red-cross-nl", names: { en: "Red Cross", nl: "Rode Kruis" }, country: "NL", ids: ["S4"] },
  { key: "ifaw", names: { en: "IFAW" }, country: "NL", ids: ["S8"] },
  { key: "eu-commission", names: { en: "European Commission", nl: "Europese Commissie" }, country: "EU", ids: ["S11"] },
  { key: "no-dsb", names: { en: "DSB" }, country: "NO", ids: ["S13"] },
  { key: "se-mcf", names: { en: "MCF" }, country: "SE", ids: ["S12"] },
  { key: "us-ready-gov", names: { en: "ready.gov" }, country: "US", ids: ["S9"] },
];

const ORG_BY_ID: ReadonlyMap<string, number> = new Map(
  SOURCE_ORGS.flatMap((org, rank) => org.ids.map((id) => [id, rank] as const)),
);

/** "Name (CC)" for one organisation. */
export function formatOrg(org: SourceOrg, language: string): string {
  const nl = language.toLowerCase().startsWith("nl");
  return `${(nl ? org.names.nl : undefined) ?? org.names.en} (${org.country})`;
}

/**
 * One entry per organisation for the given source ids: duplicates merged, fixed order (not the
 * order of the ids), unknown ids left out.
 */
export function sourceEntries(ids: readonly string[], language = "en"): string[] {
  const ranks = new Set<number>();
  for (const id of ids) {
    const rank = ORG_BY_ID.get(id);
    if (rank !== undefined) ranks.add(rank);
  }
  return [...ranks].sort((a, b) => a - b).map((rank) => formatOrg(SOURCE_ORGS[rank]!, language));
}

/** The text after "Listed by:", or "" when no id is known. */
export function formatSources(ids: readonly string[], language = "en"): string {
  return sourceEntries(ids, language).join(", ");
}
