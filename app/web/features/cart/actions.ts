"use server";

import { callApi } from "@/shared/api/client";
import type { QuoteFn } from "./cart";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Current prices for cart lines (POST /catalog/quote). Input comes from the browser, so it is checked here. */
export async function quoteLines(lines: Parameters<QuoteFn>[0]): ReturnType<QuoteFn> {
  const valid =
    Array.isArray(lines) &&
    lines.length >= 1 &&
    lines.length <= 100 &&
    lines.every((line) => typeof line?.variantId === "string" && UUID.test(line.variantId) && Number.isInteger(line.quantity) && line.quantity >= 1 && line.quantity <= 999);
  if (!valid) return { ok: false, status: 400 };

  const result = await callApi<{ lines: { variantId: string; unitPriceAmount: number }[] }>("/catalog/quote", {
    method: "POST",
    body: { lines: lines.map(({ variantId, quantity }) => ({ variantId, quantity })) },
  });
  if (!result.ok) return { ok: false, status: result.status };
  return { ok: true, lines: result.data.lines.map(({ variantId, unitPriceAmount }) => ({ variantId, unitPriceAmount })) };
}
