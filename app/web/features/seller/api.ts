import "server-only";
import { cache } from "react";
import { api, type ApiResult } from "@/shared/api/client";
import type { Order, OrderPage, OrderStatus } from "@/features/orders/orders";
import type { StockPage, Warehouse } from "./inventory";
import type { ProductStatus, SellerProductPage, SellerProductState } from "./products";
import type { SellerShop } from "./seller";

/** The signed-in user's shops. Deduplicated per request: the layout and the page both need them. */
export const getMyShops = cache(async (): Promise<SellerShop[]> => {
  const result = await api<SellerShop[]>("/shops/me");
  if (!result.ok) throw new Error(`GET /shops/me failed with status ${result.status}`);
  return result.data;
});

/** null when the shop does not exist or belongs to someone else. */
export async function getMyShop(id: string): Promise<SellerShop | null> {
  return (await getMyShops()).find((shop) => shop.id === id) ?? null;
}

export function listShopProducts(shopId: string, query: { status?: ProductStatus; page: number; limit: number }): Promise<ApiResult<SellerProductPage>> {
  const params = new URLSearchParams({ page: String(query.page), limit: String(query.limit), sort: "newest" });
  if (query.status) params.set("status", query.status);
  return api<SellerProductPage>(`/seller/shops/${shopId}/catalog/products?${params}`);
}

/** null when the product does not exist or belongs to another shop (the API answers 404 for both). */
export async function getShopProduct(shopId: string, id: string): Promise<SellerProductState | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const result = await api<SellerProductState>(`/seller/shops/${shopId}/catalog/products/${id}`);
  if (!result.ok && (result.status === 404 || result.status === 400)) return null;
  if (!result.ok) throw new Error(`GET seller product failed with status ${result.status}`);
  return result.data;
}

export function listWarehouses(shopId: string): Promise<ApiResult<Warehouse[]>> {
  return api<Warehouse[]>(`/seller/shops/${shopId}/inventory/warehouses`);
}

export function listStocks(shopId: string, page: number, limit: number): Promise<ApiResult<StockPage>> {
  return api<StockPage>(`/seller/shops/${shopId}/inventory/stocks?page=${page}&limit=${limit}`);
}

export function listShopOrders(shopId: string, query: { status?: OrderStatus; page: number; limit: number }): Promise<ApiResult<OrderPage>> {
  const params = new URLSearchParams({ page: String(query.page), limit: String(query.limit) });
  if (query.status) params.set("status", query.status);
  return api<OrderPage>(`/seller/shops/${shopId}/orders?${params}`);
}

/** null when the order does not exist or belongs to another shop (the API answers 404 for both). */
export async function getShopOrder(shopId: string, id: string): Promise<Order | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const result = await api<Order>(`/seller/shops/${shopId}/orders/${id}`);
  if (!result.ok && (result.status === 404 || result.status === 400)) return null;
  if (!result.ok) throw new Error(`GET seller order failed with status ${result.status}`);
  return result.data;
}
