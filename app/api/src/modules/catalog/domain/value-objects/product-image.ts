import { CatalogValidationError } from '../errors/catalog.errors.js';
import { CATALOG_LIMITS } from '../policies/catalog-input.policy.js';

export interface ProductImage {
  url: string;
  alt: string;
  assetId?: string;
  thumbnailUrl?: string;
}

export interface ProductImageInput {
  url: string;
  alt?: string;
  assetId?: string;
  thumbnailUrl?: string;
}

/** The variant's own first image, else the product's; the thumbnail when there is one. */
export function coverImageUrl(
  variantImages: readonly ProductImage[],
  productImages: readonly ProductImage[],
): string | null {
  const image = variantImages[0] ?? productImages[0];
  return image ? (image.thumbnailUrl ?? image.url) : null;
}

export function normalizeProductImages(value: unknown): ProductImage[] {
  if (!Array.isArray(value) || value.length > CATALOG_LIMITS.images) {
    throw new CatalogValidationError('Sản phẩm có tối đa 10 ảnh');
  }
  const urls = new Set<string>();
  return value.map((image: unknown) => {
    if (typeof image !== 'object' || image === null || Array.isArray(image)) {
      throw new CatalogValidationError('Ảnh sản phẩm phải là đối tượng');
    }
    const input = image as Record<string, unknown>;
    if (
      typeof input.url !== 'string' ||
      input.url.trim().length > CATALOG_LIMITS.imageUrl
    ) {
      throw new CatalogValidationError(
        'URL ảnh có tối đa 2048 ký tự',
      );
    }
    let url: URL;
    try {
      url = new URL(input.url.trim());
    } catch {
      throw new CatalogValidationError(
        'URL ảnh phải là URL HTTP hoặc HTTPS',
      );
    }
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      !url.hostname ||
      url.username ||
      url.password ||
      url.href.length > CATALOG_LIMITS.imageUrl
    ) {
      throw new CatalogValidationError(
        'URL ảnh phải là HTTP hoặc HTTPS, không chứa thông tin đăng nhập và có tối đa 2048 ký tự',
      );
    }
    if (urls.has(url.href)) {
      throw new CatalogValidationError('URL ảnh sản phẩm phải không trùng nhau');
    }
    urls.add(url.href);
    const alt = input.alt === undefined ? '' : input.alt;
    if (
      typeof alt !== 'string' ||
      Array.from(alt).length > CATALOG_LIMITS.imageAlt
    ) {
      throw new CatalogValidationError(
        'Văn bản thay thế của ảnh có tối đa 200 ký tự',
      );
    }
    if (
      input.assetId !== undefined &&
      (typeof input.assetId !== 'string' ||
        !input.assetId.trim() ||
        input.assetId.length > 100)
    ) {
      throw new CatalogValidationError(
        'Mã tệp ảnh không được để trống',
      );
    }
    if (input.thumbnailUrl !== undefined) {
      if (typeof input.thumbnailUrl !== 'string')
        throw new CatalogValidationError('URL ảnh thu nhỏ không hợp lệ');
      let thumbnail: URL;
      try {
        thumbnail = new URL(String(input.thumbnailUrl));
      } catch {
        throw new CatalogValidationError('URL ảnh thu nhỏ không hợp lệ');
      }
      if (
        !['http:', 'https:'].includes(thumbnail.protocol) ||
        thumbnail.username ||
        thumbnail.password ||
        thumbnail.href.length > 2048
      ) {
        throw new CatalogValidationError('URL ảnh thu nhỏ không hợp lệ');
      }
    }
    return {
      url: url.href,
      alt,
      ...(input.assetId === undefined ? {} : { assetId: input.assetId.trim() }),
      ...(input.thumbnailUrl === undefined
        ? {}
        : { thumbnailUrl: String(input.thumbnailUrl) }),
    };
  });
}
