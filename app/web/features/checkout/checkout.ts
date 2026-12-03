import type { CartLine } from "@/features/cart/cart";
import type { ApiFailure } from "@/shared/api/errors";

export interface CheckoutKey {
  signature: string;
  key: string;
}

/**
 * The idempotency key for placing an order: the same while the cart holds the same lines, so a double
 * click or a resubmit returns the first checkout instead of a second one; a new one once the cart changes.
 */
export function checkoutKey(lines: Pick<CartLine, "variantId" | "quantity">[], stored: CheckoutKey | null, newKey: () => string): CheckoutKey {
  const signature = lines
    .map((line) => `${line.variantId}:${line.quantity}`)
    .sort()
    .join(",");
  return stored?.signature === signature ? stored : { signature, key: newKey() };
}

/** Failures where the API certainly created no order: only then may the next attempt use a new key. */
const NOTHING_CREATED = new Set(["ORDER_PRICE_CHANGED", "ORDER_OUT_OF_STOCK", "ORDER_ITEM_UNAVAILABLE"]);

/**
 * Whether a failed checkout may start over with a new idempotency key. A dropped connection, 5xx or 429
 * may hide an order the API already committed, so those keep the key and a retry replays it instead.
 */
export function startsNewCheckout(failure: Pick<ApiFailure, "status" | "code">): boolean {
  return failure.status === 400 || (failure.status === 409 && failure.code !== null && NOTHING_CREATED.has(failure.code));
}
