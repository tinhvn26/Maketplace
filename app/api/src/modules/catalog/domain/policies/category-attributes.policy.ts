import { CatalogValidationError } from '../errors/catalog.errors.js';
import { normalizeVariantAttributes } from '../value-objects/variant-attributes.js';

export interface CategoryAttributeDefinition {
  key: string;
  values: string[];
  required: boolean;
}

export function normalizeCategoryAttributeDefinitions(
  value: unknown,
): CategoryAttributeDefinition[] {
  if (!Array.isArray(value) || value.length > 10)
    throw new CatalogValidationError(
      'Danh mục có tối đa 10 tuỳ chọn',
    );
  const keys = new Set<string>();
  return value.map((item: unknown) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item))
      throw new CatalogValidationError('Tuỳ chọn danh mục không hợp lệ');
    const definition = item as Record<string, unknown>;
    if (
      typeof definition.key !== 'string' ||
      typeof definition.required !== 'boolean' ||
      !Array.isArray(definition.values) ||
      definition.values.length === 0 ||
      definition.values.length > 50
    )
      throw new CatalogValidationError(
        'Tuỳ chọn danh mục cần có khoá, từ 1 đến 50 giá trị và cờ bắt buộc kiểu boolean',
      );
    const key = Object.keys(
      normalizeVariantAttributes({ [definition.key]: 'option' }),
    )[0];
    if (keys.has(key))
      throw new CatalogValidationError('Khoá tuỳ chọn danh mục phải không trùng nhau');
    keys.add(key);
    const seen = new Set<string>();
    const values = definition.values.map((entry: unknown) => {
      const normalized = normalizeVariantAttributes({ [key]: entry })[key];
      const identity = normalized.toLowerCase().normalize('NFC');
      if (seen.has(identity))
        throw new CatalogValidationError(
          'Các giá trị của tuỳ chọn danh mục phải không trùng nhau',
        );
      seen.add(identity);
      return normalized;
    });
    return { key, values, required: definition.required };
  });
}

export function validateVariantsForCategory(
  category: { attributeDefinitions?: CategoryAttributeDefinition[] },
  variants: Array<{ attributes?: Record<string, string> }>,
): void {
  const definitions = normalizeCategoryAttributeDefinitions(
    category.attributeDefinitions ?? [],
  );
  if (definitions.length === 0) return;
  const known = new Map(
    definitions.map((definition) => [definition.key, definition]),
  );
  for (const variant of variants) {
    const attributes = normalizeVariantAttributes(variant.attributes ?? {});
    for (const key of Object.keys(attributes))
      if (!known.has(key))
        throw new CatalogValidationError(
          `Danh mục này không định nghĩa thuộc tính ${key}`,
        );
    for (const definition of definitions) {
      const value = attributes[definition.key];
      if (value === undefined) {
        if (definition.required)
          throw new CatalogValidationError(
            `Danh mục này bắt buộc thuộc tính ${definition.key}`,
          );
      } else if (
        !definition.values.some(
          (option) =>
            option.toLowerCase().normalize('NFC') ===
            value.toLowerCase().normalize('NFC'),
        )
      ) {
        throw new CatalogValidationError(
          `Thuộc tính ${definition.key} không phải tuỳ chọn hợp lệ của danh mục`,
        );
      }
    }
  }
}
