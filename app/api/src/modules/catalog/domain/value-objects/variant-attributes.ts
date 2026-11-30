import { CatalogValidationError } from '../errors/catalog.errors.js';
import { CATALOG_LIMITS } from '../policies/catalog-input.policy.js';

export function normalizeVariantAttributes(
  value: unknown,
): Record<string, string> {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value) ||
    (Object.getPrototypeOf(value) !== Object.prototype &&
      Object.getPrototypeOf(value) !== null)
  ) {
    throw new CatalogValidationError(
      'Thuộc tính biến thể phải là đối tượng thường',
    );
  }
  const entries = Object.entries(value);
  if (entries.length > CATALOG_LIMITS.attributes) {
    throw new CatalogValidationError(
      'Biến thể có tối đa 10 thuộc tính',
    );
  }
  const keys = new Set<string>();
  const normalized = entries.map(([rawKey, rawValue]) => {
    const key = rawKey.normalize('NFC').trim().toLowerCase().normalize('NFC');
    if (
      !key ||
      Array.from(key).length > CATALOG_LIMITS.attributeKey ||
      ['__proto__', 'constructor', 'prototype'].includes(key)
    ) {
      throw new CatalogValidationError(
        'Tên thuộc tính phải có từ 1 đến 40 ký tự và không được dùng tên dành riêng',
      );
    }
    if (keys.has(key)) {
      throw new CatalogValidationError(
        'Tên thuộc tính phải không trùng nhau sau khi chuẩn hoá',
      );
    }
    keys.add(key);
    if (typeof rawValue !== 'string') {
      throw new CatalogValidationError('Giá trị thuộc tính phải là chuỗi');
    }
    const normalizedValue = rawValue.normalize('NFC').trim();
    if (
      !normalizedValue ||
      Array.from(normalizedValue).length > CATALOG_LIMITS.attributeValue
    ) {
      throw new CatalogValidationError(
        'Giá trị thuộc tính phải có từ 1 đến 80 ký tự',
      );
    }
    return [key, normalizedValue] as const;
  });
  return Object.fromEntries(normalized);
}

/** Empty legacy option maps have no selectable combination to reserve. */
export function variantAttributeCombination(
  attributes: Record<string, string>,
): string | null {
  const keys = Object.keys(attributes).sort();
  if (keys.length === 0) return null;
  return JSON.stringify(
    keys.map((key) => [key, attributes[key].toLowerCase().normalize('NFC')]),
  );
}
