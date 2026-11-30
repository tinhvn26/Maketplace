import { CatalogValidationError } from '../../domain/errors/catalog.errors.js';
import type {
  AdminProductListQuery,
  ProductListQuery,
} from '../ports/catalog.repository.js';
import { normalizeVariantAttributes } from '../../domain/value-objects/variant-attributes.js';

/** Application pagination rules also protect callers outside HTTP. */
export function normalizeProductQuery<T extends ProductListQuery>(query: T): T {
  const offset = (query.page - 1) * query.limit;
  if (
    !Number.isSafeInteger(query.page) ||
    query.page < 1 ||
    !Number.isSafeInteger(query.limit) ||
    query.limit < 1 ||
    query.limit > 100 ||
    !Number.isSafeInteger(offset) ||
    offset > 2_147_483_647 ||
    (query.q !== undefined &&
      (typeof query.q !== 'string' || Array.from(query.q).length > 100)) ||
    (query.categoryId !== undefined &&
      (typeof query.categoryId !== 'string' || !query.categoryId.trim()))
  ) {
    throw new CatalogValidationError('Tìm kiếm hoặc phân trang không hợp lệ');
  }
  const status = (query as AdminProductListQuery).status;
  if (
    status !== undefined &&
    !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)
  ) {
    throw new CatalogValidationError('Trạng thái sản phẩm không được hỗ trợ');
  }
  for (const amount of [query.minPrice, query.maxPrice]) {
    if (
      amount !== undefined &&
      (!Number.isInteger(amount) || amount < 0 || amount > 2_147_483_647)
    ) {
      throw new CatalogValidationError(
        'Khoảng giá phải là số VND nguyên từ 0 đến 2147483647',
      );
    }
  }
  for (const id of [query.brandId, query.shopId]) {
    if (
      id !== undefined &&
      (typeof id !== 'string' || !id.trim() || id.length > 200)
    )
      throw new CatalogValidationError('Mã bộ lọc không hợp lệ');
  }
  const attributes =
    query.attributes === undefined
      ? undefined
      : normalizeVariantAttributes(query.attributes);
  if (attributes && Object.keys(attributes).length > 5)
    throw new CatalogValidationError('Chỉ được lọc theo tối đa 5 thuộc tính biến thể');
  if (
    query.minPrice !== undefined &&
    query.maxPrice !== undefined &&
    query.minPrice > query.maxPrice
  ) {
    throw new CatalogValidationError(
      'Giá tối thiểu không được lớn hơn giá tối đa',
    );
  }
  if (
    query.sort !== undefined &&
    !['newest', 'price-asc', 'price-desc', 'name-asc'].includes(query.sort)
  ) {
    throw new CatalogValidationError('Kiểu sắp xếp sản phẩm không được hỗ trợ');
  }
  return {
    ...query,
    q: query.q?.trim() || undefined,
    sort: query.sort ?? 'newest',
    ...(query.categoryId === undefined
      ? {}
      : { categoryId: query.categoryId.trim() }),
    ...(query.shopId === undefined ? {} : { shopId: query.shopId.trim() }),
    ...(query.brandId === undefined ? {} : { brandId: query.brandId.trim() }),
    ...(attributes === undefined ? {} : { attributes }),
  };
}

export function assertProductVersion(version: number): void {
  if (
    !Number.isSafeInteger(version) ||
    version < 0 ||
    version > 2_147_483_646
  ) {
    throw new CatalogValidationError('Phiên bản phải là số nguyên không âm');
  }
}
