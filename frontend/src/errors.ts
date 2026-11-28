/** Barcode lookup error helpers (generic error formatting comes from the shared UI library). */

/** True when a barcode lookup failed because the product was not found. */
export function isBarcodeNotFound(err: unknown): boolean {
  if (typeof err === "object" && err !== null) {
    const o = err as Record<string, unknown>;
    if (o.code === "not_found") return true;
    const msg = typeof o.message === "string" ? o.message.toLowerCase() : "";
    if (msg.includes("product not found") || msg.includes("not found")) {
      return true;
    }
  }
  if (typeof err === "string" && /not found/i.test(err)) return true;
  return false;
}

export const BARCODE_NOT_FOUND_MESSAGE =
  "No product found for this barcode.";
