/**
 * Ready Home onboarding wizard. `first` asks the questions (people, duration, pets) for a new
 * household; `add` is the item-only "Add from template" dialog for a household that is set up.
 */

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import "@tempi-marathon/ha-panel-ui/components/badge/badge.js";
import "@tempi-marathon/ha-panel-ui/components/button/button.js";
import "@tempi-marathon/ha-panel-ui/components/checkbox/checkbox.js";
import "@tempi-marathon/ha-panel-ui/components/input/input.js";
import "@tempi-marathon/ha-panel-ui/components/modal/modal.js";
import "@tempi-marathon/ha-panel-ui/components/radio-group/radio-group.js";
import "@tempi-marathon/ha-panel-ui/components/section/section.js";
import { formatHassError } from "@tempi-marathon/ha-panel-ui/helpers/errors.js";
import {
  wizardApply,
  wizardComplete,
  wizardPreview,
  type SettingsDto,
  type WizardApplyResult,
  type WizardPreviewDto,
  type WizardRowDto,
} from "../api";
import { createPanelLocalize } from "../localize";
import type { HomeAssistant } from "../types";
import {
  AGE_KEYS,
  CUSTOM,
  DAYS_MAX,
  DAYS_MIN,
  SOURCES_DOC_URL,
  applyErrorKey,
  buildAnswers,
  buildSelection,
  compositionError,
  durationError,
  emptyChoice,
  errorCode,
  answersFromSettings,
  defaultForm,
  petErrors,
  previewText,
  rowId,
  rowState,
  sourceLabels,
  toggleableIds,
  type Choice,
  type SavedContext,
  type WizardForm,
} from "../wizard";
import { renderStepper, stepperStyles } from "./wizard_stepper";

export type WizardMode = "first" | "add";
type Step = "intro" | "people" | "duration" | "pets" | "items" | "review";

/** Result of a finished wizard: `null` result means Skip. */
export interface WizardDoneDetail {
  mode: WizardMode;
  result: WizardApplyResult | null;
}

const FLOW: Step[] = ["people", "duration", "pets", "items", "review"];
/** The item-only dialog skips the questions: its answers come from the saved settings. */
const ADD_FLOW: Step[] = ["items", "review"];

export class ReadyHomeWizard extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  /** The household this wizard works on; every call carries it. */
  @property({ attribute: false }) configEntryId: string | null = null;
  @property() mode: WizardMode = "first";
  /** Saved settings the item-only dialog (`add`) is based on. */
  @property({ attribute: false }) prefill: SettingsDto | null = null;
  /** Show as a dialog (`add`); otherwise inline in the page (first run). */
  @property({ type: Boolean }) modal = false;

  @state() private _step: Step = "intro";
  @state() private _form: WizardForm = defaultForm();
  /** Item-only dialog: the answers taken from the saved settings, and how to describe them. */
  @state() private _saved: ReturnType<typeof answersFromSettings> | null = null;
  @state() private _showErrors = false;
  @state() private _preview: WizardPreviewDto | null = null;
  @state() private _texts: WizardPreviewDto["texts"] | null = null;
  @state() private _previewBusy = false;
  @state() private _previewError = "";
  @state() private _choice: Choice = emptyChoice();
  @state() private _ignoredOpen: Record<string, boolean> = {};
  @state() private _busy = false;
  @state() private _error = "";

  private _alive = false;
  private _previewToken = 0;
  private _t = createPanelLocalize(() => this.hass);

  connectedCallback(): void {
    super.connectedCallback();
    this._alive = true;
    if (this.mode === "add") {
      this._step = "items";
      this._startAdd();
    } else {
      this._step = "intro";
      this._form = defaultForm();
      void this._loadTexts();
    }
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    // The settings can arrive after the dialog opened.
    if (this.mode === "add" && changed.has("prefill") && this._alive && this.prefill && !this._saved) {
      this._startAdd();
    }
  }

  /** Item-only dialog: no questions; the suggestions are sized from the saved settings. */
  private _startAdd() {
    if (!this.prefill) return;
    this._saved = answersFromSettings(this.prefill);
    this._preview = null;
    this._choice = emptyChoice();
    void this._loadPreview();
  }

  /** What the preview and apply calls send: the typed answers, or the saved settings. */
  private _answers() {
    return this.mode === "add" && this._saved ? this._saved.answers : buildAnswers(this._form);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    // Answers live only in this element: leaving (a switch, a closed panel) drops them.
    this._alive = false;
    this._previewToken++;
  }

  private get _language(): string {
    return this.hass?.locale?.language || this.hass?.language || "en";
  }

  /** Text for a key from the server (preview `texts`), or "" when it sent none. */
  private _serverText(key: string | null | undefined): string {
    const texts = { ...this._texts, ...this._preview?.texts };
    return previewText({ texts } as WizardPreviewDto, key, this._language);
  }

  /** Server text for a key, else the built-in text for the same thing. */
  private _text(key: string, fallbackKey: string): string {
    return this._serverText(key) || this._t(fallbackKey);
  }

  /** Texts (duration note, pet water hint) are needed before the first real preview. */
  private async _loadTexts() {
    if (compositionError(this._form) || durationError(this._form)) return;
    try {
      const preview = await wizardPreview(
        this.hass,
        buildAnswers({ ...this._form, pets: [] }),
        this.configEntryId,
      );
      if (this._alive && preview?.texts) this._texts = preview.texts;
    } catch {
      // The built-in texts are used.
    }
  }

  private async _loadPreview() {
    const token = ++this._previewToken;
    this._previewBusy = true;
    this._previewError = "";
    try {
      const preview = await wizardPreview(this.hass, this._answers(), this.configEntryId);
      if (!this._alive || token !== this._previewToken) return;
      this._preview = preview;
      if (preview.texts) this._texts = preview.texts;
    } catch (err) {
      if (!this._alive || token !== this._previewToken) return;
      this._preview = null;
      this._previewError = this._errorText(err);
    } finally {
      if (this._alive && token === this._previewToken) this._previewBusy = false;
    }
  }

  private _errorText(err: unknown): string {
    const code = errorCode(err);
    const key = applyErrorKey(code);
    return key === "wizard.error_generic"
      ? this._t(key, { message: formatHassError(err) })
      : this._t(key);
  }

  // ---- navigation -------------------------------------------------------

  private get _flow(): Step[] {
    return this.mode === "add" ? ADD_FLOW : FLOW;
  }

  private _stepError(step: Step): boolean {
    if (step === "people") return compositionError(this._form) !== null;
    if (step === "duration") return durationError(this._form) !== null;
    if (step === "pets") return petErrors(this._form).some((e) => Object.keys(e).length > 0);
    return false;
  }

  private _next = () => {
    if (this._busy) return;
    if (this._stepError(this._step)) {
      this._showErrors = true;
      return;
    }
    this._showErrors = false;
    this._error = "";
    const next = this._flow[this._flow.indexOf(this._step) + 1];
    if (!next) return;
    this._step = next;
    if (next === "items") void this._loadPreview();
  };

  private _back = () => {
    if (this._busy) return;
    this._showErrors = false;
    this._error = "";
    const flow = this._flow;
    const index = flow.indexOf(this._step);
    if (index <= 0) {
      if (this.mode === "first") this._step = "intro";
      return;
    }
    this._step = flow[index - 1] as Step;
  };

  private _continue = () => {
    this._step = "people";
  };

  private _close = () => {
    this.dispatchEvent(new CustomEvent("wizard-close", { bubbles: true, composed: true }));
  };

  private _done(result: WizardApplyResult | null) {
    this.dispatchEvent(
      new CustomEvent<WizardDoneDetail>("wizard-done", {
        detail: { mode: this.mode, result },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _skip = async () => {
    if (this._busy) return;
    this._busy = true;
    this._error = "";
    try {
      await wizardComplete(this.hass, this.configEntryId);
      // Not guarded: the live households list may already have removed this wizard.
      this._done(null);
    } catch (err) {
      if (this._alive) this._error = this._errorText(err);
    } finally {
      if (this._alive) this._busy = false;
    }
  };

  private _apply = async () => {
    if (this._busy || !this._preview) return;
    const selection = buildSelection(this._preview, this._choice);
    this._busy = true;
    this._error = "";
    try {
      const result = await wizardApply(
        this.hass,
        this._answers(),
        selection.selected,
        selection.ignored,
        this.configEntryId,
      );
      this._done(result);
    } catch (err) {
      // Nothing was changed and the answers stay, so the user can fix it and try again.
      if (this._alive) this._error = this._errorText(err);
    } finally {
      if (this._alive) this._busy = false;
    }
  };

  // ---- form updates -----------------------------------------------------

  private _setCount(key: (typeof AGE_KEYS)[number], value: string) {
    this._form = { ...this._form, counts: { ...this._form.counts, [key]: value } };
  }

  private _setPet(index: number, patch: Partial<WizardForm["pets"][number]>) {
    this._form = {
      ...this._form,
      pets: this._form.pets.map((p, i) => (i === index ? { ...p, ...patch } : p)),
    };
  }

  private _addPet = () => {
    this._form = {
      ...this._form,
      pets: [...this._form.pets, { name: "", type: "", food: "", water: "" }],
    };
  };

  private _removePet(index: number) {
    this._form = { ...this._form, pets: this._form.pets.filter((_, i) => i !== index) };
  }

  private _updateChoice(patch: Partial<{ [K in keyof Choice]: Set<string> }>) {
    this._choice = {
      unchecked: patch.unchecked ?? this._choice.unchecked,
      ignoredNow: patch.ignoredNow ?? this._choice.ignoredNow,
      restored: patch.restored ?? this._choice.restored,
    };
  }

  private _toggleRow(id: string, checked: boolean) {
    const unchecked = new Set(this._choice.unchecked);
    if (checked) unchecked.delete(id);
    else unchecked.add(id);
    this._updateChoice({ unchecked });
  }

  private _toggleAll(ids: string[], on: boolean) {
    const unchecked = new Set(this._choice.unchecked);
    for (const id of ids) {
      if (on) unchecked.delete(id);
      else unchecked.add(id);
    }
    this._updateChoice({ unchecked });
  }

  private _ignoreRow(id: string) {
    const ignoredNow = new Set(this._choice.ignoredNow);
    ignoredNow.add(id);
    this._updateChoice({ ignoredNow });
  }

  private _restoreRow(id: string) {
    const ignoredNow = new Set(this._choice.ignoredNow);
    const restored = new Set(this._choice.restored);
    const unchecked = new Set(this._choice.unchecked);
    // Brings back a row ignored in this run, or one the household had ignored before.
    if (ignoredNow.delete(id)) {
      /* back to suggested */
    } else {
      restored.add(id);
    }
    unchecked.delete(id);
    this._updateChoice({ ignoredNow, restored, unchecked });
  }

  // ---- render -----------------------------------------------------------

  protected render() {
    const heading =
      this.mode === "add" ? this._t("dialog.template_title") : this._t("wizard.title");
    const body = html`${this._renderBody()}`;
    const actions = this._renderActions();
    if (this.modal) {
      return html`<hpu-modal
        open
        fullscreen-mobile
        class="wizard-modal"
        heading=${heading}
        @hpu-close=${(e: CustomEvent<{ reason?: string }>) => {
          // A stray click outside must not throw away the answers.
          if (e.detail?.reason === "backdrop") {
            e.preventDefault();
            return;
          }
          this._close();
        }}
      >
        ${body}
        <div slot="actions" class="actions">${actions}</div>
      </hpu-modal>`;
    }
    return html`<hpu-section class="wizard-inline" heading=${heading}>
      ${body}
      <div class="actions inline-actions">${actions}</div>
    </hpu-section>`;
  }

  private _btn(
    label: string,
    variant: "filled" | "outlined" | "text",
    onClick: () => void,
    disabled = false,
    cls = "",
  ) {
    return html`<hpu-button
      class=${cls}
      variant=${variant}
      tone="primary"
      ?disabled=${disabled}
      @hpu-click=${onClick}
      >${label}</hpu-button
    >`;
  }

  private _renderActions(): TemplateResult | typeof nothing {
    const step = this._step;
    if (step === "intro") {
      return html`${this._btn(this._t("wizard.skip"), "outlined", this._skip, this._busy, "wizard-skip")}
      ${this._btn(this._t("wizard.continue"), "filled", this._continue, this._busy, "wizard-continue")}`;
    }
    const cancel =
      this.mode === "add"
        ? this._btn(this._t("action.cancel"), "text", this._close, this._busy, "wizard-cancel")
        : nothing;
    const back =
      step === "people" || (step === "items" && this.mode === "add")
        ? nothing
        : this._btn(this._t("wizard.back"), "text", this._back, this._busy, "wizard-back");
    if (step === "review") {
      const selection = this._preview ? buildSelection(this._preview, this._choice) : null;
      const nothingToDo =
        this.mode === "add" && (!selection || selection.selectedCount + selection.ignoredCount === 0);
      const label =
        this.mode === "first"
          ? this._t("wizard.finish", { n: selection?.selectedCount ?? 0 })
          : this._t("template.add_selected", { n: selection?.selectedCount ?? 0 });
      return html`${cancel}${back}${this._btn(label, "filled", this._apply, this._busy || !this._preview || nothingToDo, "wizard-apply")}`;
    }
    const nextDisabled = this._busy || (step === "items" && (this._previewBusy || !this._preview));
    return html`${cancel}${back}${this._btn(this._t("wizard.next"), "filled", this._next, nextDisabled, "wizard-next")}`;
  }

  private _renderBody(): TemplateResult {
    const step = this._step;
    return html`
      ${this.mode === "first" ? this._renderStepper() : nothing}
      ${this.mode === "add" && step === "items" ? this._renderContext() : nothing}
      ${step === "intro" ? this._renderIntro() : nothing}
      ${step === "people" ? this._renderPeople() : nothing}
      ${step === "duration" ? this._renderDuration() : nothing}
      ${step === "pets" ? this._renderPets() : nothing}
      ${step === "items" ? this._renderItems() : nothing}
      ${step === "review" ? this._renderReview() : nothing}
      ${this._error ? html`<div class="error" role="alert">${this._error}</div>` : nothing}
    `;
  }

  private _renderStepper() {
    const index = FLOW.indexOf(this._step);
    if (index < 0) return nothing;
    const steps = FLOW.map((id) => ({ id, label: this._t(`wizard.step_${id}`) }));
    return renderStepper(steps, index, {
      label: this._t("wizard.stepper_label"),
      done: this._t("wizard.step_done"),
      compact: this._t("wizard.step_compact", {
        n: index + 1,
        total: FLOW.length,
        label: steps[index]!.label,
      }),
    });
  }

  /** One plural-aware phrase such as "2 adults" from the `wizard.ctx_*` strings. */
  private _count(kind: string, n: number): string {
    const one = new Intl.PluralRules(this._language).select(n) === "one";
    return this._t(`wizard.ctx_${kind}_${one ? "one" : "other"}`, { n: this._formatNumber(n) });
  }

  /** "Based on your household: 2 adults, 1 child, 3 days, 1 pet. Change this in the settings." */
  private _renderContext() {
    const saved: SavedContext | undefined = this._saved?.context;
    if (!saved) return nothing;
    if (saved.assumed) {
      return html`<p class="field-hint add-context" role="note">${this._t("wizard.add_context_none")}</p>`;
    }
    const parts = [
      ...AGE_KEYS.filter((k) => saved.counts[k] > 0).map((k) => this._count(k, saved.counts[k])),
      this._count("days", saved.days),
      ...(saved.pets > 0 ? [this._count("pets", saved.pets)] : []),
    ];
    return html`<p class="field-hint add-context" role="note">
      ${this._t("wizard.add_context", { summary: parts.join(", ") })}
    </p>`;
  }

  private _renderIntro() {
    return html`
      <h3 class="step-title">${this._t("wizard.intro_title")}</h3>
      <p>${this._t("wizard.intro_text")}</p>
      <p class="field-hint">${this._t("wizard.intro_skip_hint")}</p>
    `;
  }

  private _numberField(
    label: string,
    value: string,
    onInput: (v: string) => void,
    opts: { error?: string; hint?: string; name?: string } = {},
  ) {
    return html`<hpu-input
      name=${opts.name ?? ""}
      label=${label}
      inputmode="numeric"
      hint=${opts.hint ?? ""}
      error=${opts.error ? this._t(opts.error) : ""}
      .value=${value}
      @hpu-input=${(e: CustomEvent<{ value: string }>) => onInput(e.detail.value)}
    ></hpu-input>`;
  }

  private _renderPeople() {
    const error = this._showErrors ? compositionError(this._form) : null;
    return html`
      <h3 class="step-title">${this._t("wizard.people_title")}</h3>
      <p class="field-hint">${this._t("wizard.people_hint")}</p>
      <div class="grid2">
        ${AGE_KEYS.map((key) =>
          this._numberField(
            this._t(`household.${key}`),
            this._form.counts[key],
            (v) => this._setCount(key, v),
            { name: `count_${key}` },
          ),
        )}
      </div>
      ${error ? html`<div class="error" role="alert">${this._t(error)}</div>` : nothing}
    `;
  }

  private _renderDuration() {
    const presets = [
      { value: "72", label: this._t("wizard.duration_72") },
      { value: "168", label: this._t("wizard.duration_168") },
      { value: "336", label: this._t("wizard.duration_336") },
      { value: "720", label: this._t("wizard.duration_720") },
      { value: CUSTOM, label: this._t("wizard.duration_custom") },
    ];
    const custom = this._form.durationChoice === CUSTOM;
    const error = this._showErrors ? durationError(this._form) : null;
    return html`
      <h3 class="step-title">${this._t("wizard.duration_title")}</h3>
      <hpu-radio-group
        class="duration-choice"
        label=${this._t("wizard.duration_title")}
        .options=${presets}
        .value=${this._form.durationChoice}
        @hpu-change=${(e: CustomEvent<{ value: string }>) => {
          this._form = { ...this._form, durationChoice: e.detail.value };
        }}
      ></hpu-radio-group>
      ${custom
        ? this._numberField(
            this._t("wizard.duration_custom_label"),
            this._form.customDuration,
            (v) => {
              this._form = { ...this._form, customDuration: v };
            },
            { name: "custom_duration", error: error ?? undefined },
          )
        : nothing}
      <p class="field-hint duration-note">${this._text("duration_note", "wizard.duration_note")}</p>
      ${error && !custom ? html`<div class="error" role="alert">${this._t(error)}</div>` : nothing}
    `;
  }

  private _renderPets() {
    const errors = petErrors(this._form);
    return html`
      <h3 class="step-title">${this._t("wizard.pets_title")}</h3>
      <p class="field-hint">${this._t("wizard.pets_hint")}</p>
      ${this._form.pets.map(
        (pet, i) => html`
          <div class="pet-card" data-pet=${i}>
            <div class="grid2">
              <hpu-input
                name="pet_name"
                label=${this._t("wizard.pet_name")}
                error=${this._showErrors && errors[i]?.name ? this._t(errors[i]!.name!) : ""}
                .value=${pet.name}
                @hpu-input=${(e: CustomEvent<{ value: string }>) =>
                  this._setPet(i, { name: e.detail.value })}
              ></hpu-input>
              <hpu-input
                name="pet_type"
                label=${this._t("wizard.pet_type")}
                .value=${pet.type}
                @hpu-input=${(e: CustomEvent<{ value: string }>) =>
                  this._setPet(i, { type: e.detail.value })}
              ></hpu-input>
              <hpu-input
                name="pet_food"
                label=${this._t("wizard.pet_food")}
                inputmode="decimal"
                error=${this._showErrors && errors[i]?.food ? this._t(errors[i]!.food!) : ""}
                .value=${pet.food}
                @hpu-input=${(e: CustomEvent<{ value: string }>) =>
                  this._setPet(i, { food: e.detail.value })}
              ></hpu-input>
              <hpu-input
                name="pet_water"
                label=${this._t("wizard.pet_water")}
                inputmode="decimal"
                hint=${this._text("hint_pet_water", "wizard.pet_water_hint")}
                error=${this._showErrors && errors[i]?.water ? this._t(errors[i]!.water!) : ""}
                .value=${pet.water}
                @hpu-input=${(e: CustomEvent<{ value: string }>) =>
                  this._setPet(i, { water: e.detail.value })}
              ></hpu-input>
            </div>
            ${this._btn(this._t("wizard.pet_remove"), "text", () => this._removePet(i), false, "pet-remove")}
          </div>
        `,
      )}
      ${this._btn(this._t("wizard.pet_add"), "outlined", this._addPet, false, "pet-add")}
      ${this._form.pets.length === 0
        ? html`<p class="field-hint">${this._t("wizard.pets_none")}</p>`
        : nothing}
    `;
  }

  private _quantity(row: WizardRowDto, preview: WizardPreviewDto): string {
    if (row.key === "emergency_cash") {
      return `${preview.cash.currency} ${row.desired_quantity}`;
    }
    return `${row.desired_quantity} ${row.unit}`;
  }

  private _renderRowInfo(row: WizardRowDto) {
    const hint = this._serverText(row.hint);
    const labels = sourceLabels(row.sources);
    return html`
      ${hint ? html`<span class="row-hint">${hint}</span>` : nothing}
      ${labels.length
        ? html`<span class="row-sources"
            >${this._t("wizard.listed_by")} ${labels.join(", ")}</span
          >`
        : html`<span class="row-sources">${this._t("wizard.no_source")}</span>`}
    `;
  }

  private _badge(row: WizardRowDto) {
    const official = row.basis === "official";
    return html`<hpu-badge
      class="basis-badge ${official ? "official" : "suggestion"}"
      tone=${official ? "success" : "gray"}
      size="sm"
      title=${this._t(official ? "wizard.basis_official_hint" : "wizard.basis_suggestion_hint")}
      >${this._t(official ? "wizard.basis_official" : "wizard.basis_suggestion")}</hpu-badge
    >`;
  }

  private _renderItems() {
    if (this._previewBusy) return html`<p class="field-hint">${this._t("wizard.loading")}</p>`;
    const preview = this._preview;
    if (!preview) {
      return html`<div class="error" role="alert">${this._previewError}</div>
        ${this._btn(this._t("wizard.retry"), "outlined", () => void this._loadPreview(), false, "wizard-retry")}`;
    }
    const selection = buildSelection(preview, this._choice);
    return html`
      <h3 class="step-title">${this._t("wizard.items_title")}</h3>
      <p class="field-hint">${this._t("template.skip_existing")}</p>
      ${selection.existingCount
        ? html`<p class="field-hint existing-note">
            ${this._t("wizard.existing_note", { n: selection.existingCount })}
          </p>`
        : nothing}
      ${preview.templates.map((tpl) => {
        const ids = toggleableIds(tpl.id, tpl.items, this._choice);
        const allOn = ids.every((id) => !this._choice.unchecked.has(id));
        const shown = tpl.items.filter((r) => {
          const s = rowState(tpl.id, r, this._choice);
          return s === "selected" || s === "unchecked";
        });
        const ignored = tpl.items.filter((r) => {
          const s = rowState(tpl.id, r, this._choice);
          return s === "ignored" || s === "ignored_now";
        });
        if (!shown.length && !ignored.length) return nothing;
        const open = !!this._ignoredOpen[tpl.id];
        return html`
          <section class="tpl" data-template=${tpl.id}>
            <div class="tpl-head">
              <h4>${tpl.name}</h4>
              ${ids.length
                ? html`<hpu-checkbox
                    class="tpl-all"
                    .checked=${allOn}
                    @hpu-change=${() => this._toggleAll(ids, !allOn)}
                    >${this._t("template.select_all")}</hpu-checkbox
                  >`
                : nothing}
            </div>
            ${shown.map((row) => {
              const id = rowId(tpl.id, row.key);
              return html`<div class="row" data-row=${id}>
                <hpu-checkbox
                  class="row-check"
                  .checked=${!this._choice.unchecked.has(id)}
                  @hpu-change=${(e: CustomEvent<{ checked: boolean }>) =>
                    this._toggleRow(id, e.detail.checked)}
                  >${row.name}</hpu-checkbox
                >
                <span class="row-qty">${this._quantity(row, preview)}</span>
                ${this._badge(row)}
                ${this._btn(this._t("template.ignore"), "text", () => this._ignoreRow(id), this._busy, "row-ignore")}
                <div class="row-info">${this._renderRowInfo(row)}</div>
              </div>`;
            })}
            ${ignored.length
              ? html`<div class="ignored-block">
                  ${this._btn(
                    this._t(open ? "template.hide_ignored" : "template.show_ignored", { n: ignored.length }),
                    "text",
                    () => {
                      this._ignoredOpen = { ...this._ignoredOpen, [tpl.id]: !open };
                    },
                    false,
                    "ignored-toggle",
                  )}
                  ${open
                    ? ignored.map((row) => {
                        const id = rowId(tpl.id, row.key);
                        return html`<div class="row ignored-row" data-row=${id}>
                          <span class="row-name">${row.name}</span>
                          ${this._btn(this._t("template.restore"), "text", () => this._restoreRow(id), this._busy, "row-restore")}
                        </div>`;
                      })
                    : nothing}
                </div>`
              : nothing}
          </section>
        `;
      })}
      <p class="field-hint">
        <a href=${SOURCES_DOC_URL} target="_blank" rel="noopener noreferrer"
          >${this._t("wizard.sources_link")}</a
        >
      </p>
    `;
  }

  private _formatNumber(n: number): string {
    return new Intl.NumberFormat(this._language, { maximumFractionDigits: 1 }).format(n);
  }

  private _renderReview() {
    const preview = this._preview;
    if (!preview) return nothing;
    const selection = buildSelection(preview, this._choice);
    const answers = this._answers();
    const people = Object.values(answers.counts).reduce((a, b) => a + b, 0);
    const add = this.mode === "add";
    const days = Math.round((answers.duration_hours / 24) * 10) / 10;
    const targets = preview.targets;
    const footer = this._text("review_footer", "wizard.review_footer");
    const reminder = this._text("review_reminder", "wizard.review_reminder");
    return html`
      <h3 class="step-title">${this._t("wizard.review_title")}</h3>
      ${add
        ? nothing
        : html`<p class="review-summary">
              ${this._t("wizard.review_household", { people, days: this._formatNumber(days) })}
              ${answers.pets.length ? this._t("wizard.review_pets", { n: answers.pets.length }) : ""}
            </p>
            <ul class="targets">
              <li>${this._t("stat.water")}: ${this._formatNumber(targets.water_liters)} L</li>
              <li>${this._t("stat.food")}: ${this._formatNumber(targets.food_kcal)} kcal</li>
              ${targets.pet_food_g > 0
                ? html`<li>${this._t("stat.pet_food")}: ${this._formatNumber(targets.pet_food_g)} g</li>`
                : nothing}
            </ul>`}
      <p class="review-counts">
        ${this._t("wizard.review_items", { n: selection.selectedCount })}
        ${selection.ignoredCount
          ? this._t("wizard.review_ignored", { n: selection.ignoredCount })
          : ""}
      </p>
      ${preview.templates.map((tpl) => {
        const rows = tpl.items.filter((r) => rowState(tpl.id, r, this._choice) === "selected");
        return rows.length
          ? html`<section class="tpl review-tpl" data-template=${tpl.id}>
              <h4>${tpl.name}</h4>
              <ul>
                ${rows.map(
                  (r) => html`<li data-row=${rowId(tpl.id, r.key)}>
                    ${r.name} <span class="row-qty">${this._quantity(r, preview)}</span>
                    ${this._badge(r)}
                  </li>`,
                )}
              </ul>
            </section>`
          : nothing;
      })}
      ${add ? nothing : html`<p class="field-hint">${this._t("wizard.first_saves")}</p>`}
      <p class="field-hint review-footer">${footer}</p>
      <p class="field-hint review-reminder">${reminder}</p>
    `;
  }

  static styles = css`
    :host {
      display: block;
      color: var(--hpu-text);
    }
    /* The first-setup wizard is a centred column, not the full width of a desktop. */
    .wizard-inline {
      display: block;
      box-sizing: border-box;
      width: 100%;
      max-width: 700px;
      margin-inline: auto;
    }
    ${stepperStyles}
    .step-title {
      margin: 0 0 8px;
      font-size: 1.05rem;
    }
    .field-hint {
      color: var(--hpu-text-muted);
      font-size: 0.8rem;
      line-height: 1.4;
      margin: 4px 0;
    }
    .error {
      color: var(--hpu-danger-text);
      font-size: 0.9rem;
      margin: 10px 0;
    }
    .grid2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .pet-card {
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-lg);
      padding: 12px;
      margin-bottom: 12px;
      background: var(--hpu-surface-raised);
    }
    .actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
      flex-wrap: wrap;
    }
    .inline-actions {
      margin-top: 16px;
    }
    .tpl {
      margin: 12px 0;
    }
    .tpl h4 {
      margin: 0;
      font-size: 0.95rem;
    }
    .tpl-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      border-bottom: 1px solid var(--hpu-border);
      padding-bottom: 4px;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 8px;
      padding: 6px 0;
      border-bottom: 1px solid var(--hpu-border);
    }
    .row-check {
      flex: 1 1 12rem;
    }
    .row-qty {
      color: var(--hpu-text-muted);
      font-size: 0.85rem;
      white-space: nowrap;
    }
    .row-info {
      flex: 1 1 100%;
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding-left: 2rem;
      font-size: 0.75rem;
      color: var(--hpu-text-muted);
    }
    .ignored-row .row-name {
      flex: 1 1 auto;
      color: var(--hpu-text-muted);
    }
    .targets,
    .review-tpl ul {
      margin: 4px 0 8px;
      padding-left: 1.2rem;
    }
    .review-tpl h4 {
      margin-bottom: 2px;
    }
    @media (max-width: 720px) {
      .grid2 {
        grid-template-columns: 1fr;
      }
      .actions {
        justify-content: stretch;
      }
    }
  `;
}

if (!customElements.get("ready-home-wizard")) {
  customElements.define("ready-home-wizard", ReadyHomeWizard);
}

declare global {
  interface HTMLElementTagNameMap {
    "ready-home-wizard": ReadyHomeWizard;
  }
}
