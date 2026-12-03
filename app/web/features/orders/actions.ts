"use server";

import { refresh } from "next/cache";
import { api } from "@/shared/api/client";
import { field, type FormState } from "@/shared/lib/form-state";
import { orderErrorMessage, type Order } from "./orders";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Buyer cancels their own PLACED order. The reason is optional for buyers (docs/Orders.md). */
export async function cancelOrder(_state: FormState, form: FormData): Promise<FormState> {
  const orderId = field(form, "orderId");
  const version = Number(field(form, "version"));
  const reason = field(form, "reason").trim();
  if (!UUID.test(orderId) || !Number.isInteger(version) || version < 0) return { error: "Yêu cầu không hợp lệ. Tải lại trang rồi thử lại." };
  if (reason.length > 200) return { error: "Lý do tối đa 200 ký tự.", values: { reason } };

  const result = await api<Order>(`/orders/${orderId}/cancel`, { method: "POST", body: { version, reason: reason || undefined } });
  if (!result.ok) return { error: orderErrorMessage(result), values: { reason } };
  refresh();
  return { success: "Đã huỷ đơn hàng." };
}
