import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { flattenCategories, getBrands, getCategoryTree } from "@/features/catalog/api";
import { Alert, Card } from "@/shared/ui/ui";
import { getShopProduct } from "../api";
import { categoryGroups, productBadge, productOperations } from "../products";
import { ProductBadge } from "./product-badge";
import { ProductForm } from "./product-form";
import { ProductImages } from "./product-images";
import { ProductOperations } from "./product-operations";
import { VariantEditor } from "./variant-editor";

export async function ProductEditor({ shopId, productId }: { shopId: string; productId: string }) {
  const [state, tree, brands] = await Promise.all([getShopProduct(shopId, productId), getCategoryTree(), getBrands()]);
  if (!state) notFound();

  const { product, revision, lastReview } = state;
  // Edits go to the open proposal when there is one: that is what the review will publish.
  const working = revision?.snapshot ?? product;
  const review = { open: revision?.status ?? null, lastReview };
  const badge = productBadge(product.status, review);
  const locked = product.status === "ARCHIVED" || review.open === "PENDING";
  const target = { shopId, productId, version: product.version, revisionVersion: revision?.version };
  const definitions = flattenCategories(tree).find((category) => category.id === working.categoryId)?.attributeDefinitions ?? [];

  const notice =
    product.status === "ARCHIVED"
      ? "Sản phẩm đã lưu trữ và không hiện trên sàn. Khôi phục để sửa và bán lại."
      : review.open === "PENDING"
        ? "Đang chờ Marketplate duyệt. Muốn sửa tiếp thì rút yêu cầu duyệt."
        : product.status === "PUBLISHED"
          ? "Sản phẩm đang bán. Thay đổi được lưu thành bản sửa và chỉ hiện trên sàn sau khi được duyệt."
          : "Sản phẩm nháp chỉ bạn thấy. Thêm ảnh và ít nhất một phân loại có giá, rồi gửi duyệt.";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/seller/${shopId}/products`} className="inline-flex min-h-10 items-center gap-1 text-sm text-zinc-700 hover:text-brand">
          <ChevronLeft aria-hidden className="size-4" strokeWidth={1.75} />
          Sản phẩm
        </Link>
        {product.status === "PUBLISHED" && (
          <Link href={`/products/${product.slug}`} className="inline-flex min-h-10 items-center gap-1 text-sm text-brand hover:underline">
            Xem trên sàn
            <ExternalLink aria-hidden className="size-4" strokeWidth={1.75} />
          </Link>
        )}
      </div>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-lg font-semibold text-zinc-900">{working.name}</h1>
          <ProductBadge badge={badge} />
        </div>
        <p className="mt-2 text-sm text-zinc-600">{notice}</p>
        {badge.note && (
          <div className="mt-3">
            <Alert tone="error">Lý do từ chối: {badge.note}</Alert>
          </div>
        )}
        <div className="mt-4">
          <ProductOperations target={target} operations={productOperations(product.status, review.open)} />
        </div>
      </Card>

      <Card title="Thông tin">
        <fieldset disabled={locked} className="disabled:opacity-60">
          <ProductForm
            shopId={shopId}
            categories={categoryGroups(tree, working.categoryId)}
            brands={brands.map(({ id, name }) => ({ id, name }))}
            product={working}
            target={target}
          />
        </fieldset>
      </Card>

      <Card title="Ảnh">
        <ProductImages target={target} images={working.images} locked={locked} />
      </Card>

      <Card title="Phân loại" description="Mỗi phân loại có SKU, giá và trạng thái bán riêng. Tồn kho nhập ở mục Kho hàng.">
        <VariantEditor target={target} variants={working.variants} definitions={definitions} locked={locked} />
      </Card>
    </div>
  );
}

export function ProductEditorSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-10 w-32 rounded bg-zinc-200/60" />
      {[0, 1, 2].map((index) => (
        <div key={index} className="h-48 rounded-lg bg-white shadow-sm" />
      ))}
    </div>
  );
}
