/** Pure helpers for the onboarding wizard: answers, validation and the row selection. */

import type { SettingsDto, WizardAnswersDto, WizardPreviewDto, WizardRowDto } from "./api";

export const AGE_KEYS = ["adults", "children", "babies_toddlers", "seniors"] as const;
export type AgeKey = (typeof AGE_KEYS)[number];

export const DURATION_PRESETS = [72, 168, 336, 720] as const;
/** The custom duration is typed in days; it is stored and sent in hours. */
export const DAYS_MIN = 1;
export const DAYS_MAX = 365;
/** Longest saved duration the server accepts, in hours (365 days). */
const HOURS_MAX = DAYS_MAX * 24;
const HOURS_MIN = DAYS_MIN * 24;
export const COUNT_MAX = 50;
export const CUSTOM = "custom";

export interface PetForm {
  name: string;
  type: string;
  /** Daily food in grams and daily water in litres, as typed. */
  food: string;
  water: string;
}

/** What the user typed; strings so half-typed numbers survive. */
export interface WizardForm {
  counts: Record<AgeKey, string>;
  /** A preset in hours as text, or `custom`. */
  durationChoice: string;
  /** The custom duration in days, as typed. */
  customDuration: string;
  pets: PetForm[];
}

export function defaultForm(): WizardForm {
  return {
    counts: { adults: "2", children: "0", babies_toddlers: "0", seniors: "0" },
    durationChoice: "72",
    customDuration: "",
    pets: [],
  };
}

/** The saved household in words: what "Add from template" tells the user it is based on. */
export interface SavedContext {
  counts: Record<AgeKey, number>;
  /** Nothing usable was saved for people, so 2 adults are assumed. */
  assumed: boolean;
  days: number;
  pets: number;
}

/**
 * Answers for the item-only dialog, taken from the household's saved settings. They only
 * scale the suggestions: that dialog never saves settings.
 */
export function answersFromSettings(settings: SettingsDto | null | undefined): {
  answers: WizardAnswersDto;
  context: SavedContext;
} {
  const counts: Record<AgeKey, number> = { adults: 0, children: 0, babies_toddlers: 0, seniors: 0 };
  const byKey = new Map((settings?.age_categories ?? []).map((c) => [c.key, c.count]));
  let total = 0;
  for (const key of AGE_KEYS) {
    const raw = Number(byKey.get(key) ?? 0);
    const n = Number.isFinite(raw) ? Math.min(COUNT_MAX, Math.max(0, Math.floor(raw))) : 0;
    counts[key] = n;
    total += n;
  }
  let assumed = false;
  if (total < 1) {
    // Legacy households only know a headcount; read them as adults.
    const people = Math.floor(Number(settings?.number_of_people ?? 0));
    if (people >= 1) {
      counts.adults = Math.min(COUNT_MAX, people);
    } else {
      counts.adults = 2;
      assumed = true;
    }
  }
  const saved = Number(settings?.duration_hours);
  const hours = Number.isFinite(saved)
    ? Math.min(HOURS_MAX, Math.max(HOURS_MIN, Math.round(saved)))
    : 72;
  const pets = (settings?.pets ?? []).map((p) => ({
    name: (p.name || "Pet").slice(0, 100),
    type: (p.type ?? "").slice(0, 100),
    food_grams_per_day: safeAmount(p.food_grams_per_day),
    water_liters_per_day: safeAmount(p.water_liters_per_day),
  }));
  return {
    answers: { counts: { ...counts }, duration_hours: hours, pets },
    context: {
      counts,
      assumed,
      days: Math.round((hours / 24) * 10) / 10,
      pets: pets.length,
    },
  };
}

function safeAmount(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 1e6 ? n : 0;
}

const INTEGER = /^\d+$/;

function integer(text: string): number | null {
  const t = text.trim();
  return INTEGER.test(t) ? Number(t) : null;
}

/** Decimal with a dot or comma; digits only otherwise. */
export function decimal(text: string): number | null {
  const t = text.trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(t) && !/^\.\d+$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** Localize key of the problem, or null when the composition is fine. */
export function compositionError(form: WizardForm): string | null {
  let total = 0;
  for (const key of AGE_KEYS) {
    const n = integer(form.counts[key]);
    if (n === null || n > COUNT_MAX) return "wizard.error_count";
    total += n;
  }
  return total < 1 ? "wizard.error_people" : null;
}

/** The chosen duration in hours (a custom value is typed in whole days). */
export function durationHours(form: WizardForm): number | null {
  if (form.durationChoice !== CUSTOM) return integer(form.durationChoice);
  const days = integer(form.customDuration);
  return days !== null && days >= DAYS_MIN && days <= DAYS_MAX ? days * 24 : null;
}

export function durationError(form: WizardForm): string | null {
  return durationHours(form) === null ? "wizard.error_duration" : null;
}

export interface PetErrors {
  name?: string;
  food?: string;
  water?: string;
}

/** One entry per pet; empty objects mean the pet is fine. */
export function petErrors(form: WizardForm): PetErrors[] {
  return form.pets.map((p) => ({
    ...(p.name.trim() ? {} : { name: "wizard.error_pet_name" }),
    ...(decimal(p.food) === null ? { food: "wizard.error_amount" } : {}),
    ...(decimal(p.water) === null ? { water: "wizard.error_amount" } : {}),
  }));
}

export function petsValid(form: WizardForm): boolean {
  return petErrors(form).every((e) => Object.keys(e).length === 0);
}

/** The answers payload; only call when the form passed validation. */
export function buildAnswers(form: WizardForm): WizardAnswersDto {
  const counts: Record<string, number> = {};
  for (const key of AGE_KEYS) counts[key] = integer(form.counts[key]) ?? 0;
  return {
    counts,
    duration_hours: durationHours(form) ?? 72,
    pets: form.pets.map((p) => ({
      name: p.name.trim(),
      type: p.type.trim(),
      food_grams_per_day: decimal(p.food) ?? 0,
      water_liters_per_day: decimal(p.water) ?? 0,
    })),
  };
}

export function formValid(form: WizardForm): boolean {
  return !compositionError(form) && !durationError(form) && petsValid(form);
}

/** Identity of a row across templates. */
export const rowId = (templateId: string, key: string): string => `${templateId}/${key}`;

/** The user's choices on the minimum-set step (all in memory, discarded on switch/close). */
export interface Choice {
  /** Suggested rows the user switched off (neither added nor ignored). */
  unchecked: ReadonlySet<string>;
  /** Suggested rows the user ignored in this run (stored as ignores on apply). */
  ignoredNow: ReadonlySet<string>;
  /** Rows the household had ignored that the user brought back. */
  restored: ReadonlySet<string>;
}

export const emptyChoice = (): Choice => ({
  unchecked: new Set(),
  ignoredNow: new Set(),
  restored: new Set(),
});

export type RowState = "selected" | "unchecked" | "ignored_now" | "ignored" | "exists";

export function rowState(templateId: string, row: WizardRowDto, choice: Choice): RowState {
  const id = rowId(templateId, row.key);
  if (row.exists) return "exists";
  if (row.ignored && !choice.restored.has(id)) return "ignored";
  if (choice.ignoredNow.has(id)) return "ignored_now";
  if (choice.unchecked.has(id)) return "unchecked";
  return "selected";
}

export interface Selection {
  selected: Record<string, string[]>;
  ignored: Record<string, string[]>;
  selectedCount: number;
  ignoredCount: number;
  existingCount: number;
}

/**
 * What to send: keys of the rows shown by the latest preview only (the server rejects
 * others), a key never in both lists.
 */
export function buildSelection(preview: WizardPreviewDto, choice: Choice): Selection {
  const selected: Record<string, string[]> = {};
  const ignored: Record<string, string[]> = {};
  let selectedCount = 0;
  let ignoredCount = 0;
  let existingCount = 0;
  for (const template of preview.templates) {
    for (const row of template.items) {
      const state = rowState(template.id, row, choice);
      if (state === "selected") {
        (selected[template.id] ??= []).push(row.key);
        selectedCount++;
      } else if (state === "ignored_now") {
        (ignored[template.id] ??= []).push(row.key);
        ignoredCount++;
      } else if (state === "exists") {
        existingCount++;
      }
    }
  }
  return { selected, ignored, selectedCount, ignoredCount, existingCount };
}

/** Rows of one template that can be switched on and off (not owned, not ignored). */
export function toggleableIds(templateId: string, rows: WizardRowDto[], choice: Choice): string[] {
  return rows
    .filter((r) => {
      const s = rowState(templateId, r, choice);
      return s === "selected" || s === "unchecked";
    })
    .map((r) => rowId(templateId, r.key));
}

/** Text in the user's language from the preview `texts`, English as the fallback. */
export function previewText(
  preview: WizardPreviewDto | null,
  key: string | null | undefined,
  language: string,
): string {
  if (!preview || !key) return "";
  const entry = preview.texts?.[key];
  if (!entry) return "";
  const nl = language.toLowerCase().startsWith("nl");
  return (nl ? entry.nl : undefined) ?? entry.en ?? "";
}

/** Short names of the public sources behind the row sources (see docs/09). */
export const SOURCE_LABELS: Record<string, string> = {
  S1: "Rijksoverheid / Denk Vooruit: emergency kit",
  S2: "Rijksoverheid / Denk Vooruit: emergency kit FAQ",
  S3: "Rijksoverheid: what is in an emergency kit",
  S4: "Red Cross (NL)",
  S8: "IFAW: emergency plan for your pet",
  S9: "ready.gov",
  S11: "European Commission: preparedness",
  S12: "Swedish Civil Contingencies Agency (MCF)",
  S13: "Norwegian Directorate for Civil Protection (DSB)",
};

export const SOURCES_DOC_URL =
  "https://github.com/tempi-marathon/ha-ready-home/blob/main/docs/09-preparedness-sources.md";

/** Labels for known source ids, in order; unknown ids are left out. */
export function sourceLabels(ids: readonly string[]): string[] {
  return ids.map((id) => SOURCE_LABELS[id]).filter((l): l is string => !!l);
}

/** The `code` of a websocket error, when it has one. */
export function errorCode(err: unknown): string | undefined {
  if (typeof err === "object" && err !== null) {
    const code = (err as { code?: unknown }).code;
    if (typeof code === "string") return code;
  }
  return undefined;
}

/** Localize key for a wizard call that failed (unknown codes use the generic text). */
export function applyErrorKey(code: string | undefined): string {
  switch (code) {
    case "unauthorized":
      return "wizard.error_unauthorized";
    case "invalid_format":
      return "wizard.error_invalid";
    case "inventory_full":
      return "wizard.error_full";
    case "apply_failed":
      return "wizard.error_apply";
    default:
      return "wizard.error_generic";
  }
}


// ---- guidance, details and units -------------------------------------------

/**
 * Is the official minimum guidance verified for this household's country? The server
 * decides (EU member states); a preview without the flag counts as not verified.
 */
export function guidanceVerified(preview: Pick<WizardPreviewDto, "guidance"> | null | undefined): boolean {
  return preview?.guidance?.verified === true;
}

/** A row gets the "Official minimum" badge only when its basis is official AND the country is verified. */
export function rowIsOfficial(row: Pick<WizardRowDto, "basis">, verified: boolean): boolean {
  return verified && row.basis === "official";
}

/** Hours as typed days for the live "= N hours" preview, or null when the days are not valid. */
export function customHours(form: Pick<WizardForm, "durationChoice" | "customDuration">): number | null {
  if (form.durationChoice !== CUSTOM) return null;
  const days = integer(form.customDuration);
  return days !== null && days >= DAYS_MIN && days <= DAYS_MAX ? days * 24 : null;
}

export interface DetailTexts {
  /** "Listed by:" prefix. */
  listedBy: string;
  noSource: string;
  estimate: string;
  official: string;
  /** Text of the row's own note (`hint`), already in the user's language. */
  hint: string;
}

/**
 * Lines of the collapsed row detail: where the row comes from, whether the quantity is ours
 * and the row's own note. Nothing here says more than the template data does.
 */
export function rowDetailLines(
  row: Pick<WizardRowDto, "basis" | "sources">,
  verified: boolean,
  texts: DetailTexts,
): string[] {
  const labels = sourceLabels(row.sources);
  const lines = [labels.length ? `${texts.listedBy} ${labels.join(", ")}` : texts.noSource];
  lines.push(rowIsOfficial(row, verified) ? texts.official : texts.estimate);
  if (texts.hint) lines.push(texts.hint);
  return lines;
}

/** Units the panel has plural strings for (`unit.<unit>_one` and `_other`). */
export const KNOWN_UNITS = ["piece", "pack", "box", "gram", "kilogram", "liter", "milliliter"] as const;

/** Which plural string to use for a quantity (`one` or `other`) in a language. */
export function pluralForm(n: number, language: string): "one" | "other" {
  return new Intl.PluralRules(language).select(n) === "one" ? "one" : "other";
}

/** Localize key of a unit for a quantity, or null when the unit has no translation. */
export function unitKey(unit: string, n: number, language: string): string | null {
  return (KNOWN_UNITS as readonly string[]).includes(unit) ? `unit.${unit}_${pluralForm(n, language)}` : null;
}
