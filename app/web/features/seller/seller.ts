import { errorMessage, type ApiFailure } from "@/shared/api/errors";

// Shapes mirror the API responses (docs/Catalog.md, section Shops); dates arrive as strings.

export interface SellerShop {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  status: "ACTIVE" | "SUSPENDED";
  version: number;
  createdAt: string;
  updatedAt: string;
}

/** The API's slug rule: lowercase ASCII words joined by single dashes. */
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX = 180;

/** "Áo thun Đen" → "ao-thun-den": a suggestion the seller can still edit. */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, SLUG_MAX)
    .replace(/^-+|-+$/g, "");
}

const codeMessages: Record<string, string> = {
  CATALOG_VERSION_CONFLICT: "Sản phẩm vừa thay đổi ở nơi khác. Tải lại trang rồi thử lại.",
  INVENTORY_STALE_VERSION: "Tồn kho vừa thay đổi (có đơn mới hoặc lần nhập khác). Tải lại trang rồi thử lại.",
  INVENTORY_VERSION_CONFLICT: "Kho vừa được cập nhật ở nơi khác. Tải lại trang rồi thử lại.",
  INSUFFICIENT_STOCK: "Không giảm được nhiều vậy: chỉ giảm tối đa bằng số có thể bán (tồn trừ đang giữ cho đơn).",
  SHOP_CONFLICT: "Đường dẫn này đã có shop khác dùng. Hãy chọn đường dẫn khác.",
  SHOP_VERSION_CONFLICT: "Shop vừa được cập nhật ở nơi khác. Tải lại trang rồi thử lại.",
  SHOP_UNAVAILABLE: "Shop đang bị tạm khoá nên chưa thao tác được.",
  SHOP_NOT_FOUND: "Không tìm thấy shop.",
  SHOP_ACCESS_DENIED: "Bạn không quản lý shop này.",
};

/** A known code first, then the API's own sentence (catalog rules explain themselves well), then the generic text. */
export function sellerErrorMessage(failure: ApiFailure): string {
  const ownSentence = [400, 404, 409].includes(failure.status) ? failure.message : undefined;
  return (failure.code && codeMessages[failure.code]) || ownSentence || errorMessage(failure);
}
