/**
 * The one place that decides how a select is shown.
 *
 * On a touch device (or a narrow window) every select is the browser's own picker, whatever the
 * list length: no text box inside, so no on-screen keyboard and no iOS AutoFill bar. On a large
 * screen with a mouse every select is the styled popup of the component library, never the
 * browser's plain select; only long lists get a search box.
 */
import { html, nothing, type TemplateResult } from "lit";

/** Lists shorter than this do not get a search box (desktop only). */
export const SEARCH_FROM_OPTIONS = 10;

/** Touch screens, screens without hover, and narrow windows. */
export const TOUCH_QUERY = "(pointer: coarse), (hover: none), (max-width: 720px)";

export function isTouch(): boolean {
  return window.matchMedia?.(TOUCH_QUERY)?.matches ?? false;
}

export interface SelectMode {
  native: boolean;
  searchable: boolean;
}

export function selectMode(opts: { touch: boolean; options: number; searchable?: boolean }): SelectMode {
  if (opts.touch) return { native: true, searchable: false };
  const long = opts.options >= SEARCH_FROM_OPTIONS;
  return { native: false, searchable: long && (opts.searchable ?? true) };
}

export interface SelectOptionDef {
  value: string;
  label: string;
}

export interface RenderSelectOpts {
  touch: boolean;
  label: string;
  options: SelectOptionDef[];
  value: string;
  onChange: (value: string) => void;
  name?: string;
  className?: string;
  size?: string;
  title?: string;
  hideLabel?: boolean;
  placeholder?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  /** Offer a search box on desktop for long lists (lists the user grows, such as locations). */
  searchable?: boolean;
}

/** Every panel select goes through here. */
export function renderSelect(o: RenderSelectOpts): TemplateResult {
  const mode = selectMode({ touch: o.touch, options: o.options.length, searchable: o.searchable });
  return html`<hpu-select
    class=${o.className ?? ""}
    name=${o.name ?? ""}
    size=${o.size ?? nothing}
    title=${o.title ?? nothing}
    label=${o.label}
    ?hide-label=${o.hideLabel ?? false}
    placeholder=${o.placeholder ?? ""}
    hint=${o.hint ?? ""}
    error=${o.error ?? ""}
    ?required=${o.required ?? false}
    ?disabled=${o.disabled ?? false}
    ?native=${mode.native}
    ?searchable=${mode.searchable}
    search-mode=${mode.searchable ? "list" : nothing}
    .options=${o.options}
    .value=${o.value}
    @hpu-change=${(e: CustomEvent<{ value: string }>) => o.onChange(e.detail?.value ?? "")}
  ></hpu-select>`;
}
