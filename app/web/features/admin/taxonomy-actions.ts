"use server";

import { refresh, updateTag } from "next/cache";
import { SLUG, SLUG_MAX, slugify } from "@/features/seller/seller";
import { api } from "@/shared/api/client";
import { field, type FormState } from "@/shared/lib/form-state";
import { adminErrorMessage } from "./reviews";
import { MAX_DEFINITIONS, parseDefinitions } from "./taxonomy";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const INVALID = "Yêu cầu không hợp lệ. Tải lại trang rồi thử lại.";

/** Every form value as typed, to put back into the form when the save fails. */
const typed = (form: FormData) => Object.fromEntries([...form.entries()].filter((entry): entry is [string, string] => typeof entry[1] === "string"));

function nameAndSlug(form: FormData): { name: string; slug: string } | string {
  const name = field(form, "name").trim();
  const slug = field(form, "slug").trim().toLowerCase() || slugify(name);
  if (!name || name.length > 100) return "Tên dài từ 1 đến 100 ký tự.";
  if (!SLUG.test(slug) || slug.length > SLUG_MAX) return "Đường dẫn chỉ gồm chữ thường không dấu, chữ số và dấu gạch ngang.";
  return { name, slug };
}

function existing(form: FormData, idField: string): { id: string; version: number } | null {
  const id = field(form, idField);
  const version = Number(field(form, "version"));
  return UUID.test(id) && Number.isInteger(version) && version >= 0 ? { id, version } : null;
}

/** Name, slug, parent and the attribute rows of a category form. */
function category(form: FormData) {
  const details = nameAndSlug(form);
  if (typeof details === "string") return details;
  const parentId = field(form, "parentId");
  if (parentId && !UUID.test(parentId)) return "Danh mục cha không hợp lệ.";
  const rows = Array.from({ length: MAX_DEFINITIONS + 1 }, (_, index) => ({
    key: field(form, `def.key.${index}`),
    values: field(form, `def.values.${index}`),
    required: form.get(`def.required.${index}`) === "on",
  }));
  const attributeDefinitions = parseDefinitions(rows);
  if (typeof attributeDefinitions === "string") return attributeDefinitions;
  return { ...details, parentId: parentId || null, attributeDefinitions };
}

async function save(path: string, method: "POST" | "PATCH" | "DELETE", body: object, success: string, form: FormData): Promise<FormState> {
  const result = await api(path, { method, body });
  if (!result.ok) return { error: adminErrorMessage(result), values: typed(form) };
  updateTag("catalog"); // sellers' pickers and the public menus read categories and brands from this cache
  refresh();
  return { success };
}

export async function createCategory(_state: FormState, form: FormData): Promise<FormState> {
  const body = category(form);
  if (typeof body === "string") return { error: body, values: typed(form) };
  return save("/admin/catalog/categories", "POST", body, "Đã thêm danh mục.", form);
}

export async function updateCategory(_state: FormState, form: FormData): Promise<FormState> {
  const target = existing(form, "categoryId");
  if (!target) return { error: INVALID };
  const body = category(form);
  if (typeof body === "string") return { error: body, values: typed(form) };
  if (body.parentId === target.id) return { error: "Danh mục không thể là cha của chính nó.", values: typed(form) };
  return save(`/admin/catalog/categories/${target.id}`, "PATCH", { version: target.version, ...body }, "Đã lưu danh mục.", form);
}

export async function deleteCategory(_state: FormState, form: FormData): Promise<FormState> {
  const target = existing(form, "categoryId");
  if (!target) return { error: INVALID };
  return save(`/admin/catalog/categories/${target.id}`, "DELETE", { version: target.version }, "Đã xoá danh mục.", form);
}

export async function createBrand(_state: FormState, form: FormData): Promise<FormState> {
  const body = nameAndSlug(form);
  if (typeof body === "string") return { error: body, values: typed(form) };
  return save("/admin/catalog/brands", "POST", body, "Đã thêm thương hiệu.", form);
}

export async function updateBrand(_state: FormState, form: FormData): Promise<FormState> {
  const target = existing(form, "brandId");
  if (!target) return { error: INVALID };
  const body = nameAndSlug(form);
  if (typeof body === "string") return { error: body, values: typed(form) };
  return save(`/admin/catalog/brands/${target.id}`, "PATCH", { version: target.version, ...body }, "Đã lưu thương hiệu.", form);
}

export async function deleteBrand(_state: FormState, form: FormData): Promise<FormState> {
  const target = existing(form, "brandId");
  if (!target) return { error: INVALID };
  return save(`/admin/catalog/brands/${target.id}`, "DELETE", { version: target.version }, "Đã xoá thương hiệu.", form);
}
