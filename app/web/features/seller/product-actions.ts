"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import type { ProductImage } from "@/features/catalog/api";
import { api } from "@/shared/api/client";
import { field, type FormState } from "@/shared/lib/form-state";
import { getShopProduct } from "./api";
import { IMAGE_MAX_BYTES, IMAGE_TYPES, MAX_IMAGES, parseVnd, type ProductOperation, type SellerProductState } from "./products";
import { sellerErrorMessage, SLUG, SLUG_MAX } from "./seller";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SKU = /^[A-Z0-9][A-Z0-9._-]{0,63}$/;
const INVALID = "Yêu cầu không hợp lệ. Tải lại trang rồi thử lại.";
const STALE = "Sản phẩm vừa thay đổi ở nơi khác. Tải lại trang rồi thử lại.";

interface Target {
  shopId: string;
  path: string;
  versions: { version: number; revisionVersion?: number };
}

/** Every product form carries the ids and the versions it was rendered with (see TargetFields). */
function target(form: FormData): Target | null {
  const shopId = field(form, "shopId");
  const productId = field(form, "productId");
  const version = Number(field(form, "version"));
  const revision = field(form, "revisionVersion");
  const revisionVersion = revision === "" ? undefined : Number(revision);
  if (!UUID.test(shopId) || !UUID.test(productId) || !Number.isInteger(version) || version < 0) return null;
  if (revisionVersion !== undefined && (!Number.isInteger(revisionVersion) || revisionVersion < 0)) return null;
  return {
    shopId,
    path: `/seller/shops/${shopId}/catalog/products/${productId}`,
    versions: revisionVersion === undefined ? { version } : { version, revisionVersion },
  };
}

function details(form: FormData) {
  const values = {
    name: field(form, "name").trim(),
    slug: field(form, "slug").trim().toLowerCase(),
    categoryId: field(form, "categoryId"),
    brandId: field(form, "brandId"),
    description: field(form, "description").trim(),
  };
  let error: string | undefined;
  if (!values.name || values.name.length > 160) error = "Tên sản phẩm dài từ 1 đến 160 ký tự.";
  else if (!SLUG.test(values.slug) || values.slug.length > SLUG_MAX) error = "Đường dẫn chỉ gồm chữ thường không dấu, chữ số và dấu gạch ngang.";
  else if (!UUID.test(values.categoryId)) error = "Hãy chọn danh mục.";
  else if (values.brandId && !UUID.test(values.brandId)) error = "Thương hiệu không hợp lệ.";
  else if (values.description.length > 5000) error = "Mô tả tối đa 5000 ký tự.";
  return { values, error };
}

export async function createProduct(_state: FormState, form: FormData): Promise<FormState> {
  const shopId = field(form, "shopId");
  if (!UUID.test(shopId)) return { error: INVALID };
  const { values, error } = details(form);
  if (error) return { error, values };

  const { brandId, ...body } = values;
  const result = await api<SellerProductState>(`/seller/shops/${shopId}/catalog/products`, {
    method: "POST",
    body: brandId ? { ...body, brandId } : body,
  });
  if (!result.ok) return { error: sellerErrorMessage(result), values };
  redirect(`/seller/${shopId}/products/${result.data.product.id}`);
}

export async function updateProductDetails(_state: FormState, form: FormData): Promise<FormState> {
  const product = target(form);
  if (!product) return { error: INVALID };
  const { values, error } = details(form);
  if (error) return { error, values };

  const result = await api(product.path, { method: "PATCH", body: { ...product.versions, ...values, brandId: values.brandId || null } });
  if (!result.ok) return { error: sellerErrorMessage(result), values };
  refresh();
  return { success: "Đã lưu thông tin sản phẩm." };
}

/** The stored images, as long as the product is still at the versions the page showed. */
async function storedImages(product: Target, productId: string): Promise<ProductImage[] | string> {
  const state = await getShopProduct(product.shopId, productId);
  if (!state) return "Không tìm thấy sản phẩm.";
  if (state.product.version !== product.versions.version || state.revision?.version !== product.versions.revisionVersion) return STALE;
  return (state.revision?.snapshot ?? state.product).images;
}

async function saveImages(product: Target, images: ProductImage[], success: string): Promise<FormState> {
  // The API derives each shop image's URLs from its assetId, so the stored thumbnailUrl is not sent back.
  const body = { ...product.versions, images: images.map(({ assetId, url, alt }) => ({ assetId, url, alt })) };
  const result = await api(product.path, { method: "PATCH", body });
  if (!result.ok) return { error: sellerErrorMessage(result) };
  refresh();
  return { success };
}

export async function uploadProductImage(_state: FormState, form: FormData): Promise<FormState> {
  const product = target(form);
  const file = form.get("image");
  if (!product) return { error: INVALID };
  if (!(file instanceof File) || file.size === 0) return { error: "Hãy chọn một ảnh." };
  if (!IMAGE_TYPES.includes(file.type)) return { error: "Chỉ nhận ảnh PNG, JPEG hoặc WebP." };
  if (file.size > IMAGE_MAX_BYTES) return { error: "Ảnh tối đa 5 MB." };
  const images = await storedImages(product, field(form, "productId"));
  if (typeof images === "string") return { error: images };
  if (images.length >= MAX_IMAGES) return { error: `Mỗi sản phẩm có tối đa ${MAX_IMAGES} ảnh.` };

  const upload = new FormData();
  upload.set("shopId", product.shopId);
  upload.set("file", file);
  const asset = await api<{ id: string; url: string }>("/media/assets", { method: "POST", body: upload });
  if (!asset.ok) return { error: sellerErrorMessage(asset) };
  // shortcut: when saving the product fails, the uploaded file stays unused in Media; delete it there once storage costs money.
  return saveImages(product, [...images, { assetId: asset.data.id, url: asset.data.url, alt: "" }], "Đã thêm ảnh.");
}

/** Moves an image to the front (the cover) or drops it. `index` is safe: the versions prove the list is the one shown. */
export async function arrangeProductImage(_state: FormState, form: FormData): Promise<FormState> {
  const product = target(form);
  const index = Number(field(form, "index"));
  const operation = field(form, "op");
  if (!product || !Number.isInteger(index) || index < 0 || (operation !== "cover" && operation !== "remove")) return { error: INVALID };
  const images = await storedImages(product, field(form, "productId"));
  if (typeof images === "string") return { error: images };
  const image = images[index];
  if (!image) return { error: STALE };

  const others = images.filter((_, position) => position !== index);
  return operation === "cover" ? saveImages(product, [image, ...others], "Đã đổi ảnh bìa.") : saveImages(product, others, "Đã bỏ ảnh.");
}

/** Name, price, selling flag and the category's attributes (sent only when the form has attribute fields). */
function variant(form: FormData) {
  const values: Record<string, string> = { name: field(form, "name").trim(), price: field(form, "price").trim(), sku: field(form, "sku").trim().toUpperCase() };
  const attributes: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (!key.startsWith("attr.") || typeof value !== "string") continue;
    values[key] = value;
    if (value.trim()) attributes[key.slice(5)] = value.trim();
  }
  const priceAmount = parseVnd(values.price);
  let error: string | undefined;
  if (!values.name || values.name.length > 120) error = "Tên phân loại dài từ 1 đến 120 ký tự.";
  else if (priceAmount === null) error = "Giá phải là số tiền nguyên, ví dụ 150.000.";
  const hasAttributes = [...form.keys()].some((key) => key.startsWith("attr."));
  const body = { name: values.name, priceAmount, isActive: form.get("isActive") === "on", ...(hasAttributes && { attributes }) };
  return { values, error, body };
}

export async function addVariant(_state: FormState, form: FormData): Promise<FormState> {
  const product = target(form);
  if (!product) return { error: INVALID };
  const { values, error, body } = variant(form);
  if (!error && !SKU.test(values.sku)) return { error: "SKU gồm chữ, số, dấu chấm, gạch dưới hoặc gạch ngang, tối đa 64 ký tự.", values };
  if (error) return { error, values };

  const result = await api(`${product.path}/variants`, { method: "POST", body: { ...product.versions, ...body, sku: values.sku } });
  if (!result.ok) return { error: sellerErrorMessage(result), values };
  refresh();
  return { success: "Đã thêm phân loại." };
}

export async function updateVariant(_state: FormState, form: FormData): Promise<FormState> {
  const product = target(form);
  const variantId = field(form, "variantId");
  if (!product || !UUID.test(variantId)) return { error: INVALID };
  const { values, error, body } = variant(form);
  if (error) return { error, values };

  const result = await api(`${product.path}/variants/${variantId}`, { method: "PATCH", body: { ...product.versions, ...body } });
  if (!result.ok) return { error: sellerErrorMessage(result), values };
  refresh();
  return { success: "Đã lưu phân loại." };
}

const OPERATION_DONE: Record<ProductOperation, string> = {
  submit: "Đã gửi duyệt. Sản phẩm lên sàn khi Marketplate duyệt xong.",
  withdraw: "Đã rút yêu cầu duyệt. Bạn có thể sửa tiếp.",
  unpublish: "Đã ngừng bán. Muốn bán lại thì gửi duyệt.",
  archive: "Đã lưu trữ sản phẩm.",
  restore: "Đã khôi phục sản phẩm về nháp.",
};

export async function changeProductState(_state: FormState, form: FormData): Promise<FormState> {
  const product = target(form);
  const operation = field(form, "op") as ProductOperation;
  if (!product || !Object.hasOwn(OPERATION_DONE, operation)) return { error: INVALID };

  // submit and withdraw act on the open proposal; the others take the product version alone.
  const body = operation === "submit" || operation === "withdraw" ? product.versions : { version: product.versions.version };
  const result = await api(`${product.path}/${operation}`, { method: "POST", body });
  if (!result.ok) return { error: sellerErrorMessage(result) };
  if (operation === "unpublish" || operation === "archive") updateTag("catalog");
  refresh();
  return { success: OPERATION_DONE[operation] };
}
