"use server";

import { api } from "@/shared/api/client";
import { orderErrorMessage, type Order } from "@/features/orders/orders";

export type AddressField = "recipientName" | "phoneNumber" | "addressLine" | "note";

export interface PlaceOrderInput {
  idempotencyKey: string;
  lines: { variantId: string; quantity: number; expectedUnitPriceAmount: number }[];
  shippingAddress: { recipientName: string; phoneNumber: string; addressLine: string };
  note: string;
}

export type PlaceOrderResult =
  | { ok: true; checkoutId: string; orderIds: string[] }
  | { ok: false; status: number; code: string | null; error: string; field?: AddressField };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const invalid = (error: string, field?: AddressField): PlaceOrderResult => ({ ok: false, status: 400, code: null, error, field });

/** Same limits as the API (docs/Orders.md), checked here so errors land on the right field in Vietnamese. */
function checkAddress(input: PlaceOrderInput): PlaceOrderResult | null {
  const { recipientName, phoneNumber, addressLine } = input.shippingAddress;
  if (recipientName.length < 1 || recipientName.length > 100) return invalid("Nhập tên người nhận (tối đa 100 ký tự).", "recipientName");
  if (!/^\+?[0-9]{7,15}$/.test(phoneNumber)) return invalid("Số điện thoại gồm 7–15 chữ số, có thể bắt đầu bằng +.", "phoneNumber");
  if (addressLine.length < 5 || addressLine.length > 300) return invalid("Địa chỉ cần từ 5 đến 300 ký tự.", "addressLine");
  if (input.note.length > 500) return invalid("Ghi chú tối đa 500 ký tự.", "note");
  return null;
}

export async function placeOrder(raw: PlaceOrderInput): Promise<PlaceOrderResult> {
  const input: PlaceOrderInput = {
    idempotencyKey: String(raw?.idempotencyKey ?? ""),
    lines: Array.isArray(raw?.lines) ? raw.lines : [],
    shippingAddress: {
      recipientName: String(raw?.shippingAddress?.recipientName ?? "").trim(),
      phoneNumber: String(raw?.shippingAddress?.phoneNumber ?? "").replace(/[\s.-]/g, ""),
      addressLine: String(raw?.shippingAddress?.addressLine ?? "").trim(),
    },
    note: String(raw?.note ?? "").trim(),
  };

  const ids = new Set(input.lines.map((line) => line?.variantId));
  const linesValid =
    input.lines.length >= 1 &&
    input.lines.length <= 100 &&
    ids.size === input.lines.length &&
    input.lines.every(
      (line) =>
        typeof line.variantId === "string" &&
        UUID.test(line.variantId) &&
        Number.isInteger(line.quantity) &&
        line.quantity >= 1 &&
        line.quantity <= 999 &&
        Number.isInteger(line.expectedUnitPriceAmount) &&
        line.expectedUnitPriceAmount >= 0,
    );
  if (!/^[A-Za-z0-9_-]{8,100}$/.test(input.idempotencyKey) || !linesValid) return invalid("Giỏ hàng không hợp lệ. Tải lại trang rồi thử lại.");
  const addressError = checkAddress(input);
  if (addressError) return addressError;

  const result = await api<{ checkoutId: string; orders: Order[] }>("/orders", {
    method: "POST",
    body: {
      idempotencyKey: input.idempotencyKey,
      lines: input.lines.map(({ variantId, quantity, expectedUnitPriceAmount }) => ({ variantId, quantity, expectedUnitPriceAmount })),
      shippingAddress: input.shippingAddress,
      note: input.note || undefined,
    },
  });
  if (!result.ok) return { ok: false, status: result.status, code: result.code, error: orderErrorMessage(result) };
  return { ok: true, checkoutId: result.data.checkoutId, orderIds: result.data.orders.map((order) => order.id) };
}
