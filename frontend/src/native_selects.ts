/**
 * Native selects on phones and for short lists.
 *
 * The library's styled select opens a list in a popover and, when searchable, brings up the
 * on-screen keyboard; on a phone the two fight for the viewport (the list runs outside the
 * window and the field is hard to pick from). The browser's own select is made for touch, so
 * it is used on a phone and whenever the list is short enough not to need typing.
 */

/** Lists shorter than this do not need a search box or a custom popover. */
export const NATIVE_BELOW_OPTIONS = 10;

export function useNativeSelect(opts: { phone: boolean; options: number }): boolean {
  return opts.phone || opts.options < NATIVE_BELOW_OPTIONS;
}

/** A search box is only worth it on a large screen with a long list. */
export function useSearchableSelect(opts: { phone: boolean; options: number }): boolean {
  return !opts.phone && opts.options >= NATIVE_BELOW_OPTIONS;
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
  isPhone: () => boolean,
  /**
   * Text of the empty choice (for example "All locations") by the select's label. A native
   * select without one shows its first option as if it were chosen.
   */
  placeholderFor?: (label: string) => string | undefined,
): () => void {
  const apply = () => {
    const root = host.shadowRoot;
    if (!root) return;
    for (const el of Array.from(root.querySelectorAll("hpu-select"))) {
      const select = el as SelectLike;
      const want = useNativeSelect({ phone: isPhone(), options: select.options?.length ?? 0 });
      if (select.native !== want) select.native = want;
      const placeholder = placeholderFor?.(select.label ?? "");
      if (placeholder && !select.placeholder) select.placeholder = placeholder;
    }
  };
  apply();
  const root = host.shadowRoot;
  if (!root || typeof MutationObserver === "undefined") return () => undefined;
  const observer = new MutationObserver(apply);
  observer.observe(root, { childList: true, subtree: true });
  return () => observer.disconnect();
}
