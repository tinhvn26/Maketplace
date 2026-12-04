import type { CatalogAdminRepository } from './catalog.repository.js';

export type CatalogSellerRepository = Pick<
  CatalogAdminRepository,
  'findCategoryById' | 'listAdminProducts' | 'createProduct' | 'saveProduct'
>;
