import Link from "next/link";
import { PackageOpen, Plus } from "lucide-react";
import { LineImage } from "@/features/orders/components/order-parts";
import { formatVnd } from "@/shared/lib/money";
import { Pagination } from "@/shared/ui/pagination";
import { buttonClass } from "@/shared/ui/ui";
import { listShopProducts } from "../api";
import { PRODUCT_STATUSES, PRODUCT_STATUS_LABEL, productBadge, type ProductStatus, type SellerProduct } from "../products";
import { sellerErrorMessage } from "../seller";
import { ProductBadge } from "./product-badge";

const PAGE_SIZE = 20;

function priceText(product: SellerProduct): string {
  const prices = product.variants.filter((variant) => variant.isActive).map((variant) => variant.priceAmount);
  if (prices.length === 0) return "Chưa có phân loại đang bán";
  const [min, max] = [Math.min(...prices), Math.max(...prices)];
  return min === max ? formatVnd(min) : `${formatVnd(min)} – ${formatVnd(max)}`;
}

export async function ProductList({ shopId, searchParams }: { shopId: string; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const status = PRODUCT_STATUSES.find((value) => value === params.status);
  const page = Math.min(500, Math.max(1, Number.parseInt(typeof params.page === "string" ? params.page : "1", 10) || 1));
  const result = await listShopProducts(shopId, { status, page, limit: PAGE_SIZE });
  const href = (value: ProductStatus | undefined, n = 1) => {
    const query = new URLSearchParams();
    if (value) query.set("status", value);
    if (n > 1) query.set("page", String(n));
    return `/seller/${shopId}/products${query.size ? `?${query}` : ""}`;
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold text-zinc-900">Sản phẩm</h1>
        <Link href={`/seller/${shopId}/products/new`} className={buttonClass("primary", "gap-1.5")}>
          <Plus aria-hidden className="size-4" strokeWidth={2} />
          Thêm sản phẩm
        </Link>
      </div>
      <nav aria-label="Lọc theo trạng thái" className="flex overflow-x-auto rounded border border-zinc-200 bg-white">
        {[undefined, ...PRODUCT_STATUSES].map((value) => (
          <Link
            key={value ?? "all"}
            href={href(value)}
            aria-current={value === status ? "page" : undefined}
            className={`shrink-0 grow border-b-2 px-4 py-3 text-center text-sm whitespace-nowrap ${
              value === status ? "border-brand font-medium text-brand" : "border-transparent text-zinc-700 hover:text-brand"
            }`}
          >
            {value ? PRODUCT_STATUS_LABEL[value] : "Tất cả"}
          </Link>
        ))}
      </nav>

      {!result.ok ? (
        <p role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {sellerErrorMessage(result)}
        </p>
      ) : result.data.items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded border border-zinc-200 bg-white px-4 py-14 text-center">
          <PackageOpen aria-hidden className="size-10 text-zinc-300" strokeWidth={1.75} />
          <p className="text-sm text-zinc-600">{status ? "Không có sản phẩm nào ở trạng thái này." : "Shop chưa có sản phẩm nào."}</p>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-zinc-100 rounded border border-zinc-200 bg-white">
            {result.data.items.map((product) => {
              const badge = productBadge(product.status, product.review);
              const cover = product.images[0];
              return (
                <li key={product.id}>
                  <Link href={`/seller/${shopId}/products/${product.id}`} className="flex items-start gap-3 px-4 py-3 hover:bg-zinc-50">
                    <LineImage url={cover ? (cover.thumbnailUrl ?? cover.url) : null} />
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="truncate font-medium text-zinc-900">{product.name}</p>
                      <p className="text-zinc-600 tabular-nums">{priceText(product)}</p>
                      <p className="text-xs text-zinc-500">{product.variants.length} phân loại</p>
                    </div>
                    <ProductBadge badge={badge} />
                  </Link>
                </li>
              );
            })}
          </ul>
          <Pagination page={page} pages={result.data.pages} href={(n) => href(status, n)} />
        </>
      )}
    </div>
  );
}

export function ProductListSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <div className="h-11 w-full rounded bg-zinc-200/60" />
      <div className="h-12 rounded border border-zinc-200 bg-white" />
      <div className="h-72 rounded border border-zinc-200 bg-white" />
    </div>
  );
}
