export interface CartLine {
  variantId: string;
  quantity: number;
  /** Price last seen for this variant; re-quoted whenever the cart or checkout opens. */
  unitPriceAmount: number;
  productSlug: string;
  productName: string;
  variantName: string;
  imageUrl: string | null;
  shopId: string | null;
  shopName: string | null;
}

export const CART_KEY = "marketplate.cart.v1";
export const MAX_LINES = 100;
const MAX_QUANTITY = 999;

const clampQuantity = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(quantity)));
const text = (value: unknown) => typeof value === "string";
const textOrNull = (value: unknown) => value === null || typeof value === "string";

function toLine(value: unknown): CartLine | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  if (!text(v.variantId) || !(v.variantId as string)) return null;
  if (typeof v.quantity !== "number" || !Number.isFinite(v.quantity)) return null;
  if (typeof v.unitPriceAmount !== "number" || !Number.isInteger(v.unitPriceAmount) || v.unitPriceAmount < 0) return null;
  if (!text(v.productSlug) || !text(v.productName) || !text(v.variantName)) return null;
  if (!textOrNull(v.imageUrl) || !textOrNull(v.shopId) || !textOrNull(v.shopName)) return null;
  return {
    variantId: v.variantId as string,
    quantity: clampQuantity(v.quantity),
    unitPriceAmount: v.unitPriceAmount,
    productSlug: v.productSlug as string,
    productName: v.productName as string,
    variantName: v.variantName as string,
    imageUrl: v.imageUrl as string | null,
    shopId: v.shopId as string | null,
    shopName: v.shopName as string | null,
  };
}

/** Whatever localStorage holds, the result is a valid cart: bad lines are dropped, never thrown on. */
export function parseCart(raw: string | null): CartLine[] {
  let data: unknown;
  try {
    data = raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  let cart: CartLine[] = [];
  for (const item of data) {
    const line = toLine(item);
    if (line) cart = addLine(cart, line);
  }
  return cart;
}

/** Adding a variant already in the cart adds to its quantity and keeps the newest price and labels. */
export function addLine(cart: CartLine[], line: CartLine): CartLine[] {
  const existing = cart.find((item) => item.variantId === line.variantId);
  if (existing) {
    return cart.map((item) => (item === existing ? { ...line, quantity: clampQuantity(existing.quantity + line.quantity) } : item));
  }
  if (cart.length >= MAX_LINES) return cart;
  return [...cart, { ...line, quantity: clampQuantity(line.quantity) }];
}

export function setQuantity(cart: CartLine[], variantId: string, quantity: number): CartLine[] {
  return cart.map((item) => (item.variantId === variantId ? { ...item, quantity: clampQuantity(quantity || 1) } : item));
}

export function removeLines(cart: CartLine[], variantIds: string[]): CartLine[] {
  return cart.filter((item) => !variantIds.includes(item.variantId));
}

export function groupByShop(cart: CartLine[]): { shopId: string | null; shopName: string | null; lines: CartLine[] }[] {
  const groups = new Map<string | null, { shopId: string | null; shopName: string | null; lines: CartLine[] }>();
  for (const line of cart) {
    const group = groups.get(line.shopId) ?? { shopId: line.shopId, shopName: line.shopName, lines: [] };
    group.lines.push(line);
    groups.set(line.shopId, group);
  }
  return [...groups.values()];
}

const refused = (status: number) => status === 404 || status === 400;

export type QuoteFn = (
  lines: { variantId: string; quantity: number }[],
) => Promise<{ ok: true; lines: { variantId: string; unitPriceAmount: number }[] } | { ok: false; status: number }>;

export interface RequoteResult {
  cart: CartLine[];
  changed: { variantId: string; from: number; to: number }[];
  /** Variants the catalog no longer sells; they stay in the cart but cannot be ordered. */
  unavailable: string[];
}

/**
 * Re-prices the cart from the catalog. The quote API refuses the whole request when one variant is gone
 * (404), so on 404 each line is quoted alone to find the broken ones. A 400 (an id that is not even a
 * UUID, e.g. tampered storage) is handled the same way.
 */
export async function requoteCart(cart: CartLine[], quote: QuoteFn): Promise<RequoteResult> {
  if (cart.length === 0) return { cart: [], changed: [], unavailable: [] };
  const request = (lines: CartLine[]) => quote(lines.map(({ variantId, quantity }) => ({ variantId, quantity })));

  const prices = new Map<string, number>();
  const unavailable: string[] = [];
  const all = await request(cart);
  if (all.ok) {
    for (const item of all.lines) prices.set(item.variantId, item.unitPriceAmount);
  } else if (refused(all.status)) {
    const single = await Promise.all(cart.map((line) => request([line])));
    single.forEach((result, index) => {
      const { variantId } = cart[index];
      if (result.ok) result.lines.forEach((item) => prices.set(item.variantId, item.unitPriceAmount));
      else if (refused(result.status)) unavailable.push(variantId);
      else throw new Error(`Báo giá lỗi (HTTP ${result.status})`);
    });
  } else {
    throw new Error(`Báo giá lỗi (HTTP ${all.status})`);
  }

  const changed: RequoteResult["changed"] = [];
  const next = cart.map((line) => {
    const price = prices.get(line.variantId);
    if (price === undefined || price === line.unitPriceAmount) return line;
    changed.push({ variantId: line.variantId, from: line.unitPriceAmount, to: price });
    return { ...line, unitPriceAmount: price };
  });
  return { cart: next, changed, unavailable };
}
