/** Pure helpers for the onboarding wizard: answers, validation and the row selection. */

import type { SettingsDto, WizardAnswersDto, WizardPreviewDto, WizardRowDto } from "./api";

export const AGE_KEYS = ["adults", "children", "babies_toddlers", "seniors"] as const;
export type AgeKey = (typeof AGE_KEYS)[number];

export const DURATION_PRESETS = [72, 168, 336, 720] as const;
export const DURATION_MIN = 24;
export const DURATION_MAX = 720;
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

/** Prefill from a household's saved settings (the re-run); falls back to the defaults. */
export function formFromSettings(settings: SettingsDto | null | undefined): WizardForm {
  const form = defaultForm();
  if (!settings) return form;
  const byKey = new Map((settings.age_categories ?? []).map((c) => [c.key, c.count]));
  let total = 0;
  for (const key of AGE_KEYS) {
    const count = byKey.get(key) ?? 0;
    form.counts[key] = String(count);
    total += count;
  }
  if (total < 1) {
    // Legacy households only know a headcount; read them as adults.
    const people = settings.number_of_people ?? 0;
    form.counts.adults = String(people >= 1 ? people : 2);
  }
  const hours = Number(settings.duration_hours);
  if (Number.isFinite(hours) && hours >= DURATION_MIN) {
    if ((DURATION_PRESETS as readonly number[]).includes(hours)) {
      form.durationChoice = String(hours);
    } else {
      form.durationChoice = CUSTOM;
      form.customDuration = String(hours);
    }
  }
  form.pets = (settings.pets ?? []).map((p) => ({
    name: p.name,
    type: p.type ?? "",
    food: String(p.food_grams_per_day),
    water: String(p.water_liters_per_day),
  }));
  return form;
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

export function durationHours(form: WizardForm): number | null {
  if (form.durationChoice !== CUSTOM) return integer(form.durationChoice);
  const n = integer(form.customDuration);
  return n !== null && n >= DURATION_MIN && n <= DURATION_MAX ? n : null;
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
