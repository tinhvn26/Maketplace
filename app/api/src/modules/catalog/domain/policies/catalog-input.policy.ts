import { CatalogValidationError } from '../errors/catalog.errors.js';

export const CATALOG_LIMITS = {
  categoryName: 100,
  productName: 160,
  variantName: 120,
  description: 5000,
  slug: 180,
  sku: 64,
  variants: 50,
  images: 10,
  imageUrl: 2048,
  imageAlt: 200,
  attributes: 10,
  attributeKey: 40,
  attributeValue: 80,
} as const;

export function catalogName(value: unknown, maximum: number): string {
  if (typeof value !== 'string') {
    throw new CatalogValidationError('Tên phải là chuỗi');
  }
  const normalized = value.trim();
  if (!normalized || Array.from(normalized).length > maximum) {
    throw new CatalogValidationError(
      `Tên phải có từ 1 đến ${maximum} ký tự`,
    );
  }
  return normalized;
}

export function catalogSlug(value: unknown): string {
  if (typeof value !== 'string') {
    throw new CatalogValidationError('Slug phải là chuỗi');
  }
  const normalized = value.trim().toLowerCase();
  if (
    normalized.length > CATALOG_LIMITS.slug ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalized)
  ) {
    throw new CatalogValidationError(
      'Slug chỉ gồm chữ thường, chữ số và từng dấu gạch ngang phân cách, tối đa 180 ký tự',
    );
  }
  return normalized;
}

export function catalogSku(value: unknown): string {
  if (typeof value !== 'string') {
    throw new CatalogValidationError('SKU phải là chuỗi');
  }
  const normalized = value.trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9._-]{0,63}$/.test(normalized)) {
    throw new CatalogValidationError(
      'SKU phải bắt đầu bằng chữ cái hoặc chữ số và có tối đa 64 ký tự gồm chữ cái, chữ số, dấu chấm, gạch dưới hoặc gạch ngang',
    );
  }
  return normalized;
}

export function catalogDescription(value: unknown): string {
  if (
    typeof value !== 'string' ||
    Array.from(value).length > CATALOG_LIMITS.description
  ) {
    throw new CatalogValidationError(
      'Mô tả phải là chuỗi có tối đa 5000 ký tự',
    );
  }
  return value;
}

export function catalogId(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new CatalogValidationError(
      'Cần mã định danh danh mục sản phẩm không rỗng',
    );
  }
  return value.trim();
}

export function catalogDate(value: unknown): Date {
  if (!(value instanceof Date) || !Number.isFinite(value.getTime())) {
    throw new CatalogValidationError('Cần mốc thời gian hợp lệ');
  }
  return new Date(value.getTime());
}
