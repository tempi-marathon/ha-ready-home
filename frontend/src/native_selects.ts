/**
 * Selects the library's filter bar builds inside its own shadow root offer no switch for the
 * native control, so they are flagged as they appear, with the same decision as every other
 * select (see select_mode.ts).
 */
import { selectMode } from "./select_mode";

export { NATIVE_BELOW_OPTIONS } from "./select_mode";

export function useNativeSelect(opts: { touch: boolean; options: number }): boolean {
  return selectMode(opts).native;
}

/** A search box is only worth it on a large screen with a long list. */
export function useSearchableSelect(opts: { touch: boolean; options: number }): boolean {
  return selectMode(opts).searchable;
}

interface SelectLike extends Element {
  native: boolean;
  options?: unknown[];
  placeholder?: string;
  label?: string;
}

/**
 * The filter bar builds its selects inside its own shadow root and offers no switch for the
 * native control, so the selects are flagged as they appear (and as their options change).
 * Returns a function that stops watching.
 */
export function watchNativeSelects(
  host: Element,
  isTouch: () => boolean,
  /**
   * Text of the empty choice (for example "All locations") by the select's label. A native
   * select without one shows its first option as if it were chosen.
   */
  placeholderFor?: (label: string) => string | undefined,
): (() => void) & { refresh: () => void } {
  const apply = () => {
    const root = host.shadowRoot;
    if (!root) return;
    for (const el of Array.from(root.querySelectorAll("hpu-select"))) {
      const select = el as SelectLike;
      const want = useNativeSelect({ touch: isTouch(), options: select.options?.length ?? 0 });
      if (select.native !== want) select.native = want;
      const placeholder = placeholderFor?.(select.label ?? "");
      if (placeholder && !select.placeholder) select.placeholder = placeholder;
    }
  };
  apply();
  const root = host.shadowRoot;
  const watcher = (observer: MutationObserver | null) =>
    Object.assign(() => observer?.disconnect(), { refresh: apply });
  if (!root || typeof MutationObserver === "undefined") return watcher(null);
  const observer = new MutationObserver(apply);
  observer.observe(root, { childList: true, subtree: true });
  return watcher(observer);
}
