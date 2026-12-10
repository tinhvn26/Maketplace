import { describe, expect, it } from "vitest";
import type { SellerProduct, SellerVariant } from "@/features/seller/products";
import { proposalChanges } from "./reviews";

const variant = (id: string, priceAmount: number, isActive = true): SellerVariant => ({ id, sku: id, name: id, priceAmount, currency: "VND", isActive, attributes: {}, images: [] });
const product = (over: Partial<SellerProduct> = {}) =>
  ({ name: "Cốc", slug: "coc", categoryId: "cups", brandId: null, description: "Gốm", images: [{ url: "a", alt: "" }], variants: [variant("Xanh", 189000)], ...over }) as SellerProduct;
const names = (id: string) => ({ cups: "Cốc chén", lamps: "Đèn" })[id] ?? id;

describe("proposalChanges", () => {
  it("is empty when nothing changes", () => {
    expect(proposalChanges(product(), product(), names)).toEqual([]);
  });

  it("lists details, images and variant changes in words", () => {
    const proposal = product({
      name: "Cốc men rạn",
      categoryId: "lamps",
      description: "Gốm Bát Tràng",
      images: [{ url: "b", alt: "" }, { url: "a", alt: "" }],
      variants: [variant("Xanh", 175000, false), variant("Trắng", 179000)],
    });
    expect(proposalChanges(product(), proposal, names)).toEqual([
      "Tên: “Cốc” → “Cốc men rạn”",
      "Danh mục: Cốc chén → Đèn",
      "Sửa mô tả",
      "Ảnh: thêm 1, bỏ 0",
      "Giá “Xanh”: 189.000₫ → 175.000₫",
      "Tắt bán “Xanh”",
      "Thêm phân loại “Trắng” giá 179.000₫",
    ]);
  });

  it("notices a new cover even when the same images stay", () => {
    const live = product({ images: [{ url: "a", alt: "" }, { url: "b", alt: "" }] });
    expect(proposalChanges(live, product({ images: [{ url: "b", alt: "" }, { url: "a", alt: "" }] }), names)).toEqual(["Đổi thứ tự ảnh hoặc ảnh bìa"]);
  });
});
