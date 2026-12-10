"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { api } from "@/shared/api/client";
import { field, type FormState } from "@/shared/lib/form-state";
import { sellerErrorMessage, SLUG, SLUG_MAX, type SellerShop } from "./seller";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const INVALID = "Yêu cầu không hợp lệ. Tải lại trang rồi thử lại.";

/** Name and slug as the API checks them (shops.requests.ts), so most mistakes never reach it. */
function shopFields(form: FormData): { values: { name: string; slug: string }; error?: string } {
  const values = { name: field(form, "name").trim(), slug: field(form, "slug").trim().toLowerCase() };
  if (!values.name || values.name.length > 100) return { values, error: "Tên shop dài từ 1 đến 100 ký tự." };
  if (!SLUG.test(values.slug) || values.slug.length > SLUG_MAX)
    return { values, error: "Đường dẫn chỉ gồm chữ thường không dấu, chữ số và dấu gạch ngang, tối đa 180 ký tự." };
  return { values };
}

export async function createShop(_state: FormState, form: FormData): Promise<FormState> {
  const { values, error } = shopFields(form);
  if (error) return { error, values };
  const result = await api<SellerShop>("/shops", { method: "POST", body: values });
  if (!result.ok) return { error: sellerErrorMessage(result), values };
  redirect(`/seller/${result.data.id}`);
}

export async function updateShop(_state: FormState, form: FormData): Promise<FormState> {
  const shopId = field(form, "shopId");
  const version = Number(field(form, "version"));
  if (!UUID.test(shopId) || !Number.isInteger(version) || version < 0) return { error: INVALID };
  const { values, error } = shopFields(form);
  if (error) return { error, values };

  const result = await api<SellerShop>(`/shops/${shopId}`, { method: "PATCH", body: { version, ...values } });
  if (!result.ok) return { error: sellerErrorMessage(result), values };
  updateTag("catalog"); // product pages show the shop name from the cached catalog reads
  refresh();
  return { success: "Đã lưu thông tin shop." };
}
