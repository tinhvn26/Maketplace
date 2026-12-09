import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight, Store } from "lucide-react";
import { flattenCategories, getAvailability, getBrands, getCategoryTree, getProduct, getShop, searchProducts, type AttributeDefinition, type PublicProduct } from "../api";
import { toProductsQuery } from "../search-params";
import { ProductGrid } from "./product-card";
import { ProductDetail } from "./product-detail";
import { ProductReviews } from "./product-reviews";

export async function ProductView({ params }: { params: Promise<{ slug: string }> }) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const [tree, brands, shop] = await Promise.all([getCategoryTree(), getBrands(), product.shopId ? getShop(product.shopId) : null]);
  const categories = flattenCategories(tree);
  const category = categories.find((node) => node.id === product.categoryId);
  const parent = categories.find((node) => node.id === category?.parentId);
  const brandName = brands.find((brand) => brand.id === product.brandId)?.name ?? null;
  const definitions = category?.attributeDefinitions ?? [];

  return (
    <div className="space-y-4">
      <nav aria-label="Đường dẫn" className="text-sm text-zinc-600">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-brand">
              Trang chủ
            </Link>
          </li>
          {[parent, category].filter(Boolean).map((node) => (
            <li key={node!.id} className="flex items-center gap-1">
              <ChevronRight aria-hidden className="size-4 text-zinc-400" strokeWidth={1.75} />
              {node!.parentId ? (
                <Link href={`/search?category=${node!.id}`} className="hover:text-brand">
                  {node!.name}
                </Link>
              ) : (
                <span>{node!.name}</span>
              )}
            </li>
          ))}
          <li className="flex min-w-0 items-center gap-1">
            <ChevronRight aria-hidden className="size-4 text-zinc-400" strokeWidth={1.75} />
            <span aria-current="page" className="truncate text-zinc-900">
              {product.name}
            </span>
          </li>
        </ol>
      </nav>

      <section className="rounded border border-zinc-200 bg-white p-4 sm:p-5">
        <Suspense fallback={<ProductDetail product={product} brandName={brandName} shopName={shop?.name ?? null} definitions={definitions} inStock={null} />}>
          <WithStock product={product} brandName={brandName} shopName={shop?.name ?? null} definitions={definitions} />
        </Suspense>
      </section>

      {shop && (
        <section aria-label="Shop" className="flex flex-wrap items-center gap-4 rounded border border-zinc-200 bg-white p-4 sm:p-5">
          <span aria-hidden className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
            <Store className="size-6" strokeWidth={1.75} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-zinc-900">{shop.name}</p>
            <p className="text-sm text-zinc-600">Tham gia {new Intl.DateTimeFormat("vi-VN", { month: "2-digit", year: "numeric" }).format(new Date(shop.createdAt))}</p>
          </div>
          <Link href={`/shops/${shop.id}`} className="inline-flex min-h-10 items-center rounded border border-zinc-300 px-4 text-sm font-medium text-zinc-800 hover:border-brand hover:text-brand">
            Xem shop
          </Link>
        </section>
      )}

      <section aria-labelledby="description-heading" className="rounded border border-zinc-200 bg-white p-4 sm:p-5">
        <h2 id="description-heading" className="mb-3 rounded bg-zinc-50 px-3 py-2 text-sm font-semibold tracking-wide text-zinc-700 uppercase">
          Mô tả sản phẩm
        </h2>
        <p className="max-w-prose text-sm leading-6 whitespace-pre-line text-zinc-800">{product.description || "Người bán chưa thêm mô tả."}</p>
      </section>

      <ProductReviews productId={product.id} />

      {shop && <ShopProducts shopId={shop.id} productId={product.id} />}
    </div>
  );
}

/** The shop's newest products other than this one; nothing when it sells only this. */
async function ShopProducts({ shopId, productId }: { shopId: string; productId: string }) {
  const { items } = await searchProducts(toProductsQuery({ shopId, sort: "newest", page: 1, attrs: {} }, 7));
  const others = items.filter((item) => item.id !== productId).slice(0, 6);
  if (others.length === 0) return null;

  return (
    <section aria-labelledby="shop-products-heading" className="rounded border border-zinc-200 bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3 rounded bg-zinc-50 px-3 py-2">
        <h2 id="shop-products-heading" className="text-sm font-semibold tracking-wide text-zinc-700 uppercase">
          Sản phẩm khác của shop
        </h2>
        <Link href={`/shops/${shopId}`} className="shrink-0 text-sm font-medium text-brand hover:underline">
          Xem tất cả
        </Link>
      </div>
      <ProductGrid products={others} />
    </section>
  );
}

async function WithStock(props: { product: PublicProduct; brandName: string | null; shopName: string | null; definitions: AttributeDefinition[] }) {
  const inStock = await getAvailability(props.product.variants.map((variant) => variant.id));
  return <ProductDetail {...props} inStock={inStock} />;
}

export function ProductViewSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-5 w-64 rounded bg-zinc-200" />
      <div className="grid gap-6 rounded border border-zinc-200 bg-white p-4 sm:p-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="aspect-square animate-pulse rounded bg-zinc-100 motion-reduce:animate-none" />
        <div className="space-y-4">
          <div className="h-7 w-3/4 rounded bg-zinc-100" />
          <div className="h-4 w-1/3 rounded bg-zinc-100" />
          <div className="h-14 rounded bg-zinc-100" />
          <div className="h-10 w-2/3 rounded bg-zinc-100" />
        </div>
      </div>
    </div>
  );
}
