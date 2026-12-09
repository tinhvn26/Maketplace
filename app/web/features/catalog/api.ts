import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { callApi, type ApiResult } from "@/shared/api/client";

// Shapes mirror app/api/src/modules/catalog/application/query/catalog.result.ts (dates arrive as strings).

export interface ProductImage {
  url: string;
  alt: string;
  assetId?: string;
  thumbnailUrl?: string;
}

export interface ProductSummary {
  id: string;
  categoryId: string;
  shopId: string | null;
  brandId: string | null;
  name: string;
  slug: string;
  coverImage: ProductImage | null;
  priceFromAmount: number | null;
  currency: "VND";
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface PublicVariant {
  id: string;
  sku: string;
  name: string;
  priceAmount: number;
  currency: "VND";
  isActive: boolean;
  attributes: Record<string, string>;
  images: ProductImage[];
}

export interface PublicProduct {
  id: string;
  categoryId: string;
  shopId: string | null;
  brandId: string | null;
  name: string;
  slug: string;
  description: string;
  images: ProductImage[];
  variants: PublicVariant[];
  priceFromAmount: number | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface AttributeDefinition {
  key: string;
  values: string[];
  required: boolean;
}

export interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  attributeDefinitions: AttributeDefinition[];
  children: CategoryNode[];
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
}

export interface Shop {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface ProductReview {
  id: string;
  rating: number;
  comment: string | null;
  variantName: string;
  reviewer: string;
  createdAt: string;
}

export interface ProductReviewPage {
  average: number | null;
  total: number;
  items: ProductReview[];
}

export interface Page<T> {
  items: T[];
  total: number;
}

export interface BrowsePage {
  items: ProductSummary[];
  hasNext: boolean;
  nextCursor: string | null;
}

/** Cached reads fail loudly so the route's error boundary can offer a retry. */
function unwrap<T>(result: ApiResult<T>, what: string): T {
  if (!result.ok) throw new Error(`Không tải được ${what} (HTTP ${result.status})`);
  return result.data;
}

export async function getCategoryTree(): Promise<CategoryNode[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return unwrap(await callApi<CategoryNode[]>("/catalog/categories/tree"), "danh mục");
}

export async function getBrands(): Promise<Brand[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return unwrap(await callApi<Brand[]>("/catalog/brands"), "thương hiệu");
}

export async function browseProducts(cursor?: string): Promise<BrowsePage> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const query = new URLSearchParams({ limit: "24" });
  if (cursor) query.set("cursor", cursor);
  return unwrap(await callApi<BrowsePage>(`/catalog/browse?${query}`), "sản phẩm");
}

/** `query` comes from toProductsQuery so equal searches share one cache entry. */
export async function searchProducts(query: string): Promise<Page<ProductSummary>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return unwrap(await callApi<Page<ProductSummary>>(`/catalog/products?${query}`), "sản phẩm");
}

export async function getProduct(slug: string): Promise<PublicProduct | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const result = await callApi<PublicProduct>(`/catalog/products/${encodeURIComponent(slug)}`);
  if (!result.ok && (result.status === 404 || result.status === 400)) return null;
  return unwrap(result, "sản phẩm");
}

export async function getShop(id: string): Promise<Shop | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const result = await callApi<Shop>(`/shops/${id}`);
  if (!result.ok && (result.status === 404 || result.status === 400)) return null;
  return unwrap(result, "shop");
}

/** The newest reviews; null when they cannot be loaded, so the product page still renders. */
export async function getProductReviews(productId: string): Promise<ProductReviewPage | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog", `reviews:${productId}`);
  const result = await callApi<ProductReviewPage>(`/reviews?productId=${encodeURIComponent(productId)}&limit=10`);
  return result.ok ? result.data : null;
}

/**
 * Not cached: stock changes with every order. Render it inside <Suspense>.
 * Returns {} when the API is unreachable so the page still works, just without stock labels.
 */
export async function getAvailability(variantIds: string[]): Promise<Record<string, boolean>> {
  if (variantIds.length === 0) return {};
  const result = await callApi<{ variantId: string; inStock: boolean }[]>(
    `/inventory/availability?variantIds=${variantIds.slice(0, 100).join(",")}`,
  );
  return result.ok ? Object.fromEntries(result.data.map((item) => [item.variantId, item.inStock])) : {};
}

/** Flattens the tree for lookups (breadcrumbs, filter labels). */
export function flattenCategories(nodes: CategoryNode[]): CategoryNode[] {
  return nodes.flatMap((node) => [node, ...flattenCategories(node.children)]);
}
