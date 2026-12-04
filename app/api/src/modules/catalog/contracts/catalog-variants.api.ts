export const CATALOG_VARIANTS = Symbol('CATALOG_VARIANTS');

export interface CatalogVariantOwner {
  variantId: string;
  shopId: string | null;
}

export interface CatalogVariants {
  findVariantShops(ids: readonly string[]): Promise<CatalogVariantOwner[]>;
}
