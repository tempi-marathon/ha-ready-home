/** Which Inventory actions are shown as buttons and which sit in the phone's "More" menu. */

export type InventoryAction =
  | "scan"
  | "add_from_template"
  | "push_restock"
  | "add_item";

export interface InventoryActions {
  /** Always-visible buttons, in display order. */
  buttons: InventoryAction[];
  /** Entries in the "More" menu (phone layout only). */
  menu: InventoryAction[];
}

/**
 * Desktop: every action as a button (Add item last, the filled primary one). Phone: Add item
 * plus a "More" menu with the others. Users who cannot change inventory get none.
 * `phone` is the panel's own phone layout (`PHONE_QUERY`), not Home Assistant's `narrow` flag.
 */
export function inventoryActions(opts: {
  canWrite: boolean;
  phone: boolean;
  hasRestockList: boolean;
}): InventoryActions {
  if (!opts.canWrite) return { buttons: [], menu: [] };
  const secondary: InventoryAction[] = ["scan", "add_from_template"];
  if (opts.hasRestockList) secondary.push("push_restock");
  if (opts.phone) return { buttons: ["add_item"], menu: secondary };
  return { buttons: [...secondary, "add_item"], menu: [] };
}
