"use server";

import { refresh } from "next/cache";
import { api } from "@/shared/api/client";
import { field, type FormState } from "@/shared/lib/form-state";
import { MAX_QUANTITY, WAREHOUSE_CODE } from "./inventory";
import { sellerErrorMessage } from "./seller";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const INVALID = "Yêu cầu không hợp lệ. Tải lại trang rồi thử lại.";

/** Whole numbers only: "12.5" or "1e3" are refused, not rounded. */
function wholeNumber(text: string): number | null {
  return /^-?\d{1,10}$/.test(text.trim()) ? Number(text.trim()) : null;
}

function base(form: FormData): string | null {
  const shopId = field(form, "shopId");
  return UUID.test(shopId) ? `/seller/shops/${shopId}/inventory` : null;
}

async function send(path: string, body: object, success: string, values?: Record<string, string>, method: "POST" | "PATCH" = "POST"): Promise<FormState> {
  const result = await api(path, { method, body });
  if (!result.ok) return { error: sellerErrorMessage(result), values };
  refresh();
  return { success };
}

export async function createWarehouse(_state: FormState, form: FormData): Promise<FormState> {
  const path = base(form);
  const values = { name: field(form, "name").trim(), code: field(form, "code").trim(), priority: field(form, "priority").trim() };
  if (!path) return { error: INVALID };
  if (!values.name || values.name.length > 100) return { error: "Tên kho dài từ 1 đến 100 ký tự.", values };
  if (!WAREHOUSE_CODE.test(values.code)) return { error: "Mã kho gồm 1–32 ký tự chữ, số, gạch dưới hoặc gạch ngang.", values };
  const priority = values.priority ? wholeNumber(values.priority) : 100;
  if (priority === null || priority < 0 || priority > 1000) return { error: "Thứ tự ưu tiên là số nguyên từ 0 đến 1000.", values };

  return send(`${path}/warehouses`, { name: values.name, code: values.code, priority }, "Đã thêm kho.", values);
}

export async function setWarehouseActive(_state: FormState, form: FormData): Promise<FormState> {
  const path = base(form);
  const warehouseId = field(form, "warehouseId");
  const version = wholeNumber(field(form, "version"));
  const isActive = field(form, "isActive") === "true";
  if (!path || !UUID.test(warehouseId) || version === null || version < 0) return { error: INVALID };
  return send(`${path}/warehouses/${warehouseId}`, { version, isActive }, isActive ? "Đã bật kho." : "Đã tắt kho.", undefined, "PATCH");
}

/** Warehouse, variant and reason shared by receiving and adjusting. */
function stockChange(form: FormData) {
  const values = { warehouseId: field(form, "warehouseId"), variantId: field(form, "variantId"), quantity: field(form, "quantity").trim(), reason: field(form, "reason").trim() };
  const error = !UUID.test(values.warehouseId)
    ? "Hãy chọn kho."
    : !UUID.test(values.variantId)
      ? "Hãy chọn phân loại."
      : !values.reason || values.reason.length > 200
        ? "Lý do dài từ 1 đến 200 ký tự."
        : undefined;
  return { values, error, quantity: wholeNumber(values.quantity) };
}

export async function receiveStock(_state: FormState, form: FormData): Promise<FormState> {
  const path = base(form);
  const { values, error, quantity } = stockChange(form);
  if (!path) return { error: INVALID };
  if (error) return { error, values };
  if (quantity === null || quantity < 1 || quantity > MAX_QUANTITY) return { error: "Số lượng nhập là số nguyên dương.", values };

  const { warehouseId, variantId, reason } = values;
  return send(`${path}/stocks/receive`, { warehouseId, variantId, quantity, reason }, `Đã nhập ${quantity} sản phẩm vào kho.`, values);
}

export async function adjustStock(_state: FormState, form: FormData): Promise<FormState> {
  const path = base(form);
  const version = wholeNumber(field(form, "version"));
  const { values, error, quantity } = stockChange(form);
  if (!path || version === null || version < 0) return { error: INVALID };
  if (error) return { error, values };
  if (quantity === null || quantity === 0 || Math.abs(quantity) > MAX_QUANTITY) return { error: "Nhập số khác 0: số dương để tăng, số âm để giảm.", values };

  const { warehouseId, variantId, reason } = values;
  return send(`${path}/stocks/adjust`, { warehouseId, variantId, quantityDelta: quantity, reason, version }, "Đã điều chỉnh tồn kho.", values);
}
