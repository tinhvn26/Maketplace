"use server";

import { refresh } from "next/cache";
import { orderErrorMessage } from "./orders";
import { api } from "@/shared/api/client";
import { field, type FormState } from "@/shared/lib/form-state";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const INVALID = "Yêu cầu không hợp lệ. Tải lại trang rồi thử lại.";

const STEP_DONE = { confirm: "Đã xác nhận đơn.", ship: "Đã chuyển sang đang giao.", deliver: "Đã đánh dấu giao xong." } as const;

/**
 * The API path and version an order form carries; null when tampered with. The scope picks one of two fixed
 * paths, never a path sent by the browser, and the API checks the caller's right to it either way.
 */
function order(form: FormData) {
  const orderId = field(form, "orderId");
  const version = Number(field(form, "version"));
  if (!UUID.test(orderId) || !Number.isInteger(version) || version < 0) return null;
  if (field(form, "scope") === "admin") return { path: `/admin/orders/${orderId}`, version };
  const shopId = field(form, "shopId");
  return UUID.test(shopId) ? { path: `/seller/shops/${shopId}/orders/${orderId}`, version } : null;
}

/** Moves an order one step: confirm, ship or deliver. The API refuses a step that does not follow the current status. */
export async function advanceOrder(_state: FormState, form: FormData): Promise<FormState> {
  const target = order(form);
  const step = field(form, "op");
  if (!target || !Object.hasOwn(STEP_DONE, step)) return { error: INVALID };
  const result = await api(`${target.path}/${step}`, { method: "POST", body: { version: target.version } });
  if (!result.ok) return { error: orderErrorMessage(result) };
  refresh();
  return { success: STEP_DONE[step as keyof typeof STEP_DONE] };
}

/** Sellers and administrators must say why: the buyer sees the reason on their order. */
export async function cancelManagedOrder(_state: FormState, form: FormData): Promise<FormState> {
  const target = order(form);
  const reason = field(form, "reason").trim();
  if (!target) return { error: INVALID };
  if (!reason || reason.length > 200) return { error: "Hãy nhập lý do huỷ (tối đa 200 ký tự).", values: { reason } };
  const result = await api(`${target.path}/cancel`, { method: "POST", body: { version: target.version, reason } });
  if (!result.ok) return { error: orderErrorMessage(result), values: { reason } };
  refresh();
  return { success: "Đã huỷ đơn hàng." };
}
