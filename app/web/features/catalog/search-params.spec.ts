import { describe, expect, it } from "vitest";
import { parseSearch, searchHref, toProductsQuery } from "./search-params";

const UUID = "3f2b8c1e-4a5d-4e6f-8a7b-9c0d1e2f3a4b";
const BRAND = "7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";

describe("parseSearch", () => {
  it("falls back to defaults for an empty query", () => {
    expect(parseSearch({})).toEqual({ sort: "newest", page: 1, attrs: {} });
  });

  it("drops garbage instead of failing", () => {
    expect(parseSearch({ page: "-1", min: "abc", sort: "xyz" })).toEqual({ sort: "newest", page: 1, attrs: {} });
    expect(parseSearch({ page: "2.5", max: "-3", q: "   " })).toEqual({ sort: "newest", page: 1, attrs: {} });
    expect(parseSearch({ page: "99999" }).page).toBe(500);
    expect(parseSearch({ category: "not-uuid", brand: "x" })).toEqual({ sort: "newest", page: 1, attrs: {} });
  });

  it("trims and caps the keyword, and drops a max below min", () => {
    expect(parseSearch({ q: "  áo  ", min: "100000", max: "50000" })).toEqual({ q: "áo", min: 100000, sort: "newest", page: 1, attrs: {} });
    expect(parseSearch({ q: "a".repeat(150) }).q).toHaveLength(100);
  });

  it("reads the first value when a key repeats", () => {
    expect(parseSearch({ sort: ["price-asc", "name-asc"] }).sort).toBe("price-asc");
  });

  it("only keeps attribute filters once a category is chosen, at most 5", () => {
    expect(parseSearch({ "attr.size": "M" }).attrs).toEqual({});
    expect(parseSearch({ category: UUID, "attr.size": "M" }).attrs).toEqual({ size: "M" });
    const many = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`attr.k${i}`, "v"]));
    expect(Object.keys(parseSearch({ category: UUID, ...many }).attrs)).toHaveLength(5);
  });
});

describe("toProductsQuery", () => {
  it("builds a stable API query", () => {
    expect(toProductsQuery({ sort: "price-asc", page: 2, attrs: { size: "M" }, category: UUID })).toBe(
      `categoryId=${UUID}&sort=price-asc&page=2&limit=20&attributes=%7B%22size%22%3A%22M%22%7D`,
    );
    expect(toProductsQuery({ q: "áo", brand: BRAND, min: 0, max: 200000, sort: "newest", page: 1, attrs: {} })).toBe(
      `q=%C3%A1o&brandId=${BRAND}&minPrice=0&maxPrice=200000&sort=newest&page=1&limit=20`,
    );
  });

  it("scopes to a shop", () => {
    expect(toProductsQuery({ shopId: UUID, sort: "newest", page: 1, attrs: {} }, 24)).toBe(`shopId=${UUID}&sort=newest&page=1&limit=24`);
  });
});

describe("searchHref", () => {
  it("resets to page 1 when a filter changes and omits defaults", () => {
    expect(searchHref({ q: "áo", sort: "newest", page: 3, attrs: {} }, { sort: "price-asc" })).toBe("/search?q=%C3%A1o&sort=price-asc");
  });

  it("keeps the page when the patch sets it", () => {
    expect(searchHref({ q: "áo", sort: "newest", page: 1, attrs: {} }, { page: 2 })).toBe("/search?q=%C3%A1o&page=2");
  });

  it("drops attribute filters when the category changes", () => {
    expect(searchHref({ category: UUID, sort: "newest", page: 1, attrs: { size: "M" } }, { category: undefined })).toBe("/search");
    expect(searchHref({ category: UUID, sort: "newest", page: 1, attrs: {} }, { attrs: { size: "M" } })).toBe(
      `/search?category=${UUID}&attr.size=M`,
    );
  });
});

describe("parseSearch price bounds", () => {
  it("drops prices the API cannot accept (above 32-bit int)", () => {
    expect(parseSearch({ max: "99999999999" }).max).toBeUndefined();
    expect(parseSearch({ min: "2147483647" }).min).toBe(2147483647);
    expect(parseSearch({ min: "2147483648" }).min).toBeUndefined();
  });
});
