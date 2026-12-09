import "server-only";
import { api, type ApiResult } from "@/shared/api/client";
import type { Order, OrderPage, OrderReview, OrderStatus } from "./orders";

/** The signed-in buyer's orders, newest first. Not cached: it depends on the session. */
export function listMyOrders(query: { status?: OrderStatus; page?: number; limit: number }): Promise<ApiResult<OrderPage>> {
  const params = new URLSearchParams({ page: String(query.page ?? 1), limit: String(query.limit) });
  if (query.status) params.set("status", query.status);
  return api<OrderPage>(`/orders?${params}`);
}

/** null when the order does not exist or belongs to someone else (the API answers 404 for both). */
export async function getMyOrder(id: string): Promise<Order | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const result = await api<Order>(`/orders/${id}`);
  if (!result.ok && (result.status === 404 || result.status === 400)) return null;
  if (!result.ok) throw new Error(`GET /orders/${id} failed with status ${result.status}`);
  return result.data;
}

/** The buyer's reviews on one of their orders; empty when they cannot be loaded, so the order page still renders. */
export async function getMyOrderReviews(id: string): Promise<OrderReview[]> {
  const result = await api<OrderReview[]>(`/orders/${id}/reviews`);
  return result.ok ? result.data : [];
}
