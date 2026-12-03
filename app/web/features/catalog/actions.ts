"use server";

import { browseProducts, getAvailability, type BrowsePage } from "./api";

export async function loadMoreProducts(cursor: string): Promise<BrowsePage> {
  if (typeof cursor !== "string" || cursor.length === 0 || cursor.length > 500) throw new Error("Cursor không hợp lệ");
  return browseProducts(cursor);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** In-stock flags for the given variants (no quantities: the API does not expose them). */
export async function checkAvailability(variantIds: string[]): Promise<Record<string, boolean>> {
  if (!Array.isArray(variantIds) || variantIds.length > 100 || !variantIds.every((id) => typeof id === "string" && UUID.test(id))) return {};
  return getAvailability(variantIds);
}
