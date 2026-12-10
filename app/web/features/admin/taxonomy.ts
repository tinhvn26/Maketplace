import type { AttributeDefinition } from "@/features/catalog/api";

// Shapes mirror GET /admin/catalog/categories and /admin/catalog/brands; dates arrive as strings.

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  version: number;
  parentId: string | null;
  attributeDefinitions: AttributeDefinition[];
  createdAt: string;
}

export interface AdminBrand {
  id: string;
  name: string;
  slug: string;
  version: number;
  createdAt: string;
}

export const MAX_DEFINITIONS = 10;

/**
 * Attribute rows as typed in the form ("Trắng, Đen" for values) into what the API takes.
 * Blank rows are skipped; a row with only a key or only values is a mistake worth reporting.
 */
export function parseDefinitions(rows: { key: string; values: string; required: boolean }[]): AttributeDefinition[] | string {
  const definitions: AttributeDefinition[] = [];
  for (const row of rows) {
    const key = row.key.trim().toLowerCase();
    const values = [...new Set(row.values.split(",").map((value) => value.trim()).filter(Boolean))];
    if (!key && !values.length) continue;
    if (!key) return `Thuộc tính có giá trị “${values.join(", ")}” cần một mã, ví dụ size hoặc color.`;
    if (!values.length) return `Thuộc tính “${key}” cần ít nhất một giá trị.`;
    if (key.length > 40) return "Mã thuộc tính tối đa 40 ký tự.";
    if (values.length > 50 || values.some((value) => value.length > 80)) return `Thuộc tính “${key}” có tối đa 50 giá trị, mỗi giá trị tối đa 80 ký tự.`;
    if (definitions.some((definition) => definition.key === key)) return `Mã thuộc tính “${key}” bị trùng.`;
    definitions.push({ key, values, required: row.required });
  }
  return definitions.length > MAX_DEFINITIONS ? `Mỗi danh mục có tối đa ${MAX_DEFINITIONS} thuộc tính.` : definitions;
}
