import { errorMessage, type ApiFailure } from "@/shared/api/errors";

// Shapes mirror docs/Orders.md, section 4 "Response".

export const ORDER_STATUSES = ["PLACED", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PLACED: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  SHIPPED: "Đang giao",
  DELIVERED: "Đã giao",
  CANCELLED: "Đã huỷ",
};

export const CANCELLED_BY_LABEL: Record<string, string> = {
  BUYER: "Người mua",
  SELLER: "Người bán",
  ADMIN: "Quản trị viên",
  SYSTEM: "Hệ thống",
};

export interface OrderLine {
  variantId: string;
  productId: string;
  productName: string;
  variantName: string;
  sku: string;
  /** Picture taken when the order was placed; null when the product had none. */
  imageUrl: string | null;
  quantity: number;
  unitPriceAmount: number;
  lineTotalAmount: number;
}

export interface OrderReview {
  variantId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface Order {
  id: string;
  checkoutId: string;
  buyerId: string;
  shopId: string | null;
  status: OrderStatus;
  lines: OrderLine[];
  subtotalAmount: number;
  currency: "VND";
  shippingAddress: { recipientName: string; phoneNumber: string; addressLine: string };
  note: string | null;
  cancelReason: string | null;
  cancelledBy: string | null;
  version: number;
  createdAt: string;
  confirmedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
}

export interface OrderPage {
  items: Order[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

const codeMessages: Record<string, string> = {
  ORDER_PRICE_CHANGED: "Giá vừa thay đổi. Kiểm tra lại giỏ rồi đặt lại.",
  ORDER_OUT_OF_STOCK: "Một số sản phẩm không đủ hàng.",
  ORDER_ITEM_UNAVAILABLE: "Một số sản phẩm đã ngừng bán.",
  ORDER_STATE_CONFLICT: "Đơn đã đổi trạng thái, không thể thực hiện thao tác này.",
  ORDER_VERSION_CONFLICT: "Đơn vừa được cập nhật ở nơi khác. Tải lại trang rồi thử lại.",
  // Same key, different content: the first attempt was recorded, so the order exists.
  ORDER_IDEMPOTENCY_CONFLICT: "Đơn hàng này đã được đặt trước đó. Kiểm tra trong Đơn mua trước khi đặt lại.",
  ORDER_NOT_FOUND: "Không tìm thấy đơn hàng.",
  ORDER_ALREADY_REVIEWED: "Bạn đã đánh giá sản phẩm này rồi.",
};

export function orderErrorMessage(failure: ApiFailure): string {
  return (failure.code && codeMessages[failure.code]) || errorMessage(failure);
}
