export const SORTS = ["newest", "price-asc", "price-desc", "name-asc"] as const;
export type Sort = (typeof SORTS)[number];

export interface SearchState {
  q?: string;
  category?: string;
  brand?: string;
  /** Set by shop pages, never read from the URL. */
  shopId?: string;
  min?: number;
  max?: number;
  sort: Sort;
  page: number;
  attrs: Record<string, string>;
}

type RawParams = Record<string, string | string[] | undefined>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_PAGE = 500;
const MAX_ATTRS = 5;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const MAX_INT = 2147483647; // the API rejects larger prices and pages

function wholeNumber(value: string | undefined): number | undefined {
  if (!value || !/^\d{1,10}$/.test(value)) return undefined;
  const number = Number(value);
  return number <= MAX_INT ? number : undefined;
}

/** Reads /search query params leniently: anything invalid is dropped, never sent to the API. */
export function parseSearch(raw: RawParams): SearchState {
  const state: SearchState = { sort: "newest", page: 1, attrs: {} };

  const q = first(raw.q)?.trim().slice(0, 100);
  if (q) state.q = q;
  const category = first(raw.category);
  if (category && UUID.test(category)) state.category = category;
  const brand = first(raw.brand);
  if (brand && UUID.test(brand)) state.brand = brand;

  const min = wholeNumber(first(raw.min));
  const max = wholeNumber(first(raw.max));
  if (min !== undefined) state.min = min;
  if (max !== undefined && (min === undefined || max >= min)) state.max = max;

  const sort = first(raw.sort);
  if (sort && (SORTS as readonly string[]).includes(sort)) state.sort = sort as Sort;
  const page = wholeNumber(first(raw.page));
  if (page && page >= 1) state.page = Math.min(page, MAX_PAGE);

  // Attribute keys only mean something within a category's definitions.
  if (state.category) {
    for (const [key, value] of Object.entries(raw)) {
      const name = key.startsWith("attr.") ? key.slice(5).trim() : "";
      const text = first(value)?.trim();
      if (!name || !text || name.length > 50 || text.length > 100) continue;
      if (Object.keys(state.attrs).length === MAX_ATTRS) break;
      state.attrs[name] = text;
    }
  }
  return state;
}

/** Query string for GET /catalog/products, in a fixed key order so equal searches share a cache entry. */
export function toProductsQuery(s: SearchState, limit = 20): string {
  const query = new URLSearchParams();
  if (s.q) query.set("q", s.q);
  if (s.category) query.set("categoryId", s.category);
  if (s.brand) query.set("brandId", s.brand);
  if (s.shopId) query.set("shopId", s.shopId);
  if (s.min !== undefined) query.set("minPrice", String(s.min));
  if (s.max !== undefined) query.set("maxPrice", String(s.max));
  query.set("sort", s.sort);
  query.set("page", String(s.page));
  query.set("limit", String(limit));
  if (Object.keys(s.attrs).length) query.set("attributes", JSON.stringify(s.attrs));
  return query.toString();
}

/** Link to `path` with `patch` applied. Any change other than the page itself goes back to page 1. */
export function searchHref(s: SearchState, patch: Partial<SearchState>, path = "/search"): string {
  const next: SearchState = { ...s, ...patch };
  if (!("page" in patch)) next.page = 1;
  if ("category" in patch && patch.category !== s.category && !("attrs" in patch)) next.attrs = {};

  const query = new URLSearchParams();
  if (next.q) query.set("q", next.q);
  if (next.category) query.set("category", next.category);
  if (next.brand) query.set("brand", next.brand);
  if (next.min !== undefined) query.set("min", String(next.min));
  if (next.max !== undefined) query.set("max", String(next.max));
  if (next.sort !== "newest") query.set("sort", next.sort);
  if (next.page > 1) query.set("page", String(next.page));
  for (const [key, value] of Object.entries(next.attrs)) query.set(`attr.${key}`, value);
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}
