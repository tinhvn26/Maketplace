import { describe, expect, it } from "vitest";
import type { CategoryNode } from "@/features/catalog/api";
import { categoryGroups, parseVnd, productBadge, productOperations, type ProductReviewState } from "./products";

const review = (open: ProductReviewState["open"], last: "APPROVED" | "REJECTED" | null = null, note: string | null = null): ProductReviewState => ({
  open,
  lastReview: last ? { status: last, note, reviewedAt: "2026-12-10T00:00:00.000Z" } : null,
});

describe("productBadge", () => {
  it.each([
    ["DRAFT", review(null), "Nháp"],
    ["DRAFT", review("PENDING"), "Chờ duyệt"],
    ["DRAFT", review(null, "REJECTED", "Ảnh mờ"), "Bị từ chối"],
    // Still rejected while the seller fixes it: the reason must stay visible.
    ["DRAFT", review("DRAFT", "REJECTED", "Ảnh mờ"), "Bị từ chối"],
    ["DRAFT", review("PENDING", "REJECTED", "Ảnh mờ"), "Chờ duyệt"],
    ["PUBLISHED", review(null, "APPROVED"), "Đang bán"],
    ["PUBLISHED", review("DRAFT", "APPROVED"), "Đang bán · có bản sửa chưa gửi"],
    ["PUBLISHED", review("PENDING", "APPROVED"), "Đang bán · bản sửa chờ duyệt"],
    ["PUBLISHED", review(null, "REJECTED"), "Đang bán · bản sửa bị từ chối"],
    ["ARCHIVED", review("DRAFT", "REJECTED"), "Lưu trữ"],
  ] as const)("%s with %o → %s", (status, state, label) => {
    expect(productBadge(status, state).label).toBe(label);
  });

  it("carries the rejection reason", () => {
    expect(productBadge("DRAFT", review(null, "REJECTED", "Ảnh mờ")).note).toBe("Ảnh mờ");
  });
});

describe("productOperations", () => {
  it.each([
    ["DRAFT", null, ["submit", "archive"]],
    ["DRAFT", "PENDING", ["withdraw"]],
    ["PUBLISHED", null, ["unpublish", "archive"]],
    ["PUBLISHED", "DRAFT", ["submit", "unpublish", "archive"]],
    ["ARCHIVED", null, ["restore"]],
  ] as const)("%s with open %s → %o", (status, open, operations) => {
    expect(productOperations(status, open)).toEqual(operations);
  });
});

describe("parseVnd", () => {
  it.each([
    ["150.000", 150000],
    ["150000", 150000],
    [" 1 250 000 ₫", 1250000],
    ["0", 0],
    ["", null],
    ["150,000", 150000],
    ["12,5", null],
    ["-5", null],
    ["abc", null],
    ["2147483648", null],
  ])("%s → %s", (text, amount) => {
    expect(parseVnd(text)).toBe(amount);
  });
});

describe("categoryGroups", () => {
  const node = (id: string, children: CategoryNode[] = []): CategoryNode => ({ id, name: id, slug: id, parentId: null, attributeDefinitions: [], children });
  const tree = [node("fashion", [node("shirts"), node("shoes")]), node("books")];

  it("offers sub-categories grouped by root, and childless roots alone", () => {
    expect(categoryGroups(tree)).toEqual([
      { label: "fashion", options: [{ id: "shirts", name: "shirts" }, { id: "shoes", name: "shoes" }] },
      { label: null, options: [{ id: "books", name: "books" }] },
    ]);
  });

  it("keeps a product that sits in a root with children", () => {
    expect(categoryGroups(tree, "fashion")[0]).toEqual({ label: null, options: [{ id: "fashion", name: "fashion" }] });
    expect(categoryGroups(tree, "shirts")).toHaveLength(2);
  });
});
