import type { SellerProduct } from "./products";

// Shapes mirror docs/API.md, section Inventory; dates arrive as strings.

export interface Warehouse {
  id: string;
  shopId: string | null;
  name: string;
  code: string;
  priority: number;
  isActive: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface Stock {
  id: string;
  warehouseId: string;
  variantId: string;
  onHand: number;
  reserved: number;
  available: number;
  version: number;
  updatedAt: string;
}

export interface StockPage {
  items: Stock[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export const WAREHOUSE_CODE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/;
export const MAX_QUANTITY = 1_000_000_000;

export interface VariantEntry {
  productName: string;
  variantName: string;
  sku: string;
}

/** Variant choices grouped by product, and a lookup to name the variant of each stock row. */
export function variantDirectory(products: SellerProduct[]) {
  const byId = new Map<string, VariantEntry>();
  const groups = products
    .filter((product) => product.variants.length > 0)
    .map((product) => ({
      label: product.name,
      options: product.variants.map((variant) => {
        byId.set(variant.id, { productName: product.name, variantName: variant.name, sku: variant.sku });
        return { id: variant.id, name: `${variant.name} · ${variant.sku}` };
      }),
    }));
  return { groups, byId };
}
