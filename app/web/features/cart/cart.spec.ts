import { describe, expect, it, vi } from "vitest";
import { addLine, groupByShop, parseCart, removeLines, requoteCart, setQuantity, type CartLine, type QuoteFn } from "./cart";

const line = (variantId: string, extra: Partial<CartLine> = {}): CartLine => ({
  variantId,
  quantity: 1,
  unitPriceAmount: 100000,
  productSlug: `p-${variantId}`,
  productName: `Product ${variantId}`,
  variantName: "M",
  imageUrl: null,
  shopId: "shop-1",
  shopName: "Shop 1",
  ...extra,
});

describe("parseCart", () => {
  it("treats missing or corrupt storage as an empty cart", () => {
    expect(parseCart(null)).toEqual([]);
    expect(parseCart("not json")).toEqual([]);
    expect(parseCart("{}")).toEqual([]);
    expect(parseCart('"text"')).toEqual([]);
  });

  it("cleans lines from older or tampered versions", () => {
    const raw = JSON.stringify([
      line("A", { quantity: 5000 }),
      line("B", { quantity: -2 }),
      { ...line("C"), variantId: undefined },
      { ...line("D"), unitPriceAmount: "free" },
      line("A", { quantity: 3 }),
    ]);
    const cart = parseCart(raw);
    expect(cart.map((l) => [l.variantId, l.quantity])).toEqual([
      ["A", 999],
      ["B", 1],
    ]);
  });

  it("keeps at most 100 lines", () => {
    const raw = JSON.stringify(Array.from({ length: 120 }, (_, i) => line(`V${i}`)));
    expect(parseCart(raw)).toHaveLength(100);
  });
});

describe("cart edits", () => {
  it("merges a variant added twice", () => {
    const cart = addLine(addLine([], line("A", { quantity: 2 })), line("A", { quantity: 3, unitPriceAmount: 120000 }));
    expect(cart).toHaveLength(1);
    expect(cart[0]).toMatchObject({ quantity: 5, unitPriceAmount: 120000 });
    expect(addLine(cart, line("A", { quantity: 999 }))[0].quantity).toBe(999);
  });

  it("refuses a new line past 100 lines", () => {
    const full = Array.from({ length: 100 }, (_, i) => line(`V${i}`));
    expect(addLine(full, line("NEW"))).toHaveLength(100);
  });

  it("sets quantities within 1–999 and removes lines", () => {
    const cart = [line("A"), line("B")];
    expect(setQuantity(cart, "A", 0)[0].quantity).toBe(1);
    expect(setQuantity(cart, "A", 1200)[0].quantity).toBe(999);
    expect(removeLines(cart, ["A"]).map((l) => l.variantId)).toEqual(["B"]);
  });

  it("groups by shop in first-seen order", () => {
    const groups = groupByShop([line("A", { shopId: "s2" }), line("B", { shopId: "s1" }), line("C", { shopId: "s2" })]);
    expect(groups.map((g) => [g.shopId, g.lines.map((l) => l.variantId)])).toEqual([
      ["s2", ["A", "C"]],
      ["s1", ["B"]],
    ]);
  });
});

describe("requoteCart", () => {
  it("updates prices and reports what changed", async () => {
    const quote: QuoteFn = async (lines) => ({ ok: true, lines: lines.map((l) => ({ variantId: l.variantId, unitPriceAmount: l.variantId === "A" ? 150000 : 100000 })) });
    const result = await requoteCart([line("A", { unitPriceAmount: 140000 }), line("B")], quote);
    expect(result.changed).toEqual([{ variantId: "A", from: 140000, to: 150000 }]);
    expect(result.unavailable).toEqual([]);
    expect(result.cart[0].unitPriceAmount).toBe(150000);
  });

  it("finds the line that is no longer sold when the whole quote is refused", async () => {
    const quote = vi.fn<QuoteFn>(async (lines) =>
      lines.some((l) => l.variantId === "B") ? { ok: false, status: 404 } : { ok: true, lines: lines.map((l) => ({ variantId: l.variantId, unitPriceAmount: 110000 })) },
    );
    const result = await requoteCart([line("A"), line("B")], quote);
    expect(result.unavailable).toEqual(["B"]);
    expect(result.cart.find((l) => l.variantId === "A")!.unitPriceAmount).toBe(110000);
    expect(result.changed).toEqual([{ variantId: "A", from: 100000, to: 110000 }]);
  });

  it("treats a variant id the API rejects as input (400) like one no longer sold", async () => {
    const quote: QuoteFn = async (lines) =>
      lines.some((l) => l.variantId === "bogus") ? { ok: false, status: 400 } : { ok: true, lines: lines.map((l) => ({ variantId: l.variantId, unitPriceAmount: 100000 })) };
    expect((await requoteCart([line("A"), line("bogus")], quote)).unavailable).toEqual(["bogus"]);
  });

  it("fails on errors other than a missing variant", async () => {
    await expect(requoteCart([line("A")], async () => ({ ok: false, status: 500 }))).rejects.toThrow();
  });

  it("skips the call for an empty cart", async () => {
    const quote = vi.fn<QuoteFn>();
    expect(await requoteCart([], quote)).toEqual({ cart: [], changed: [], unavailable: [] });
    expect(quote).not.toHaveBeenCalled();
  });
});
