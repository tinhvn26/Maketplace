import type { SellerProduct } from "@/features/seller/products";
import { errorMessage, type ApiFailure } from "@/shared/api/errors";
import { formatVnd } from "@/shared/lib/money";

// Shapes mirror GET /admin/catalog/reviews (docs/Catalog.md, section Quản trị); dates arrive as strings.

export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";
export const REVIEW_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;
export const REVIEW_STATUS_LABEL: Record<ReviewStatus, string> = { PENDING: "Chờ duyệt", APPROVED: "Đã duyệt", REJECTED: "Đã từ chối" };

export interface CatalogReview {
  id: string;
  productId: string;
  version: number;
  status: ReviewStatus;
  /** The product as it will be published when approved. */
  snapshot: SellerProduct;
  submittedBy: string | null;
  /** null when the system voided the proposal because the product was saved directly. */
  reviewedBy: string | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * What a proposal changes on a product that is already on sale, in words a reviewer can check quickly.
 * Variants cannot be deleted, so every live variant is still in the proposal.
 */
export function proposalChanges(live: SellerProduct, proposal: SellerProduct, categoryName: (id: string) => string): string[] {
  const changes: string[] = [];
  if (live.name !== proposal.name) changes.push(`Tên: “${live.name}” → “${proposal.name}”`);
  if (live.slug !== proposal.slug) changes.push(`Đường dẫn: ${live.slug} → ${proposal.slug}`);
  if (live.categoryId !== proposal.categoryId) changes.push(`Danh mục: ${categoryName(live.categoryId)} → ${categoryName(proposal.categoryId)}`);
  if (live.brandId !== proposal.brandId) changes.push("Đổi thương hiệu");
  if (live.description !== proposal.description) changes.push("Sửa mô tả");

  const before = live.images.map((image) => image.url);
  const after = proposal.images.map((image) => image.url);
  const added = after.filter((url) => !before.includes(url)).length;
  const removed = before.filter((url) => !after.includes(url)).length;
  if (added || removed) changes.push(`Ảnh: thêm ${added}, bỏ ${removed}`);
  else if (before.join() !== after.join()) changes.push("Đổi thứ tự ảnh hoặc ảnh bìa");

  for (const variant of proposal.variants) {
    const old = live.variants.find((item) => item.id === variant.id);
    if (!old) {
      changes.push(`Thêm phân loại “${variant.name}” giá ${formatVnd(variant.priceAmount)}`);
      continue;
    }
    if (old.name !== variant.name) changes.push(`Đổi tên phân loại “${old.name}” → “${variant.name}”`);
    if (old.priceAmount !== variant.priceAmount) changes.push(`Giá “${variant.name}”: ${formatVnd(old.priceAmount)} → ${formatVnd(variant.priceAmount)}`);
    if (old.isActive !== variant.isActive) changes.push(`${variant.isActive ? "Bật" : "Tắt"} bán “${variant.name}”`);
    if (JSON.stringify(old.attributes) !== JSON.stringify(variant.attributes)) changes.push(`Đổi thuộc tính “${variant.name}”`);
  }
  return changes;
}

const codeMessages: Record<string, string> = {
  CATALOG_VERSION_CONFLICT: "Yêu cầu này vừa được xử lý hoặc thay đổi. Tải lại trang để xem trạng thái mới.",
};

/** A known code first, then the API's own sentence (catalog rules explain themselves), then the generic text. */
export function adminErrorMessage(failure: ApiFailure): string {
  const ownSentence = [400, 404, 409].includes(failure.status) ? failure.message : undefined;
  return (failure.code && codeMessages[failure.code]) || ownSentence || errorMessage(failure);
}
