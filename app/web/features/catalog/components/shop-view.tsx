import { notFound } from "next/navigation";
import { Store } from "lucide-react";
import { Pagination } from "@/shared/ui/pagination";
import { ProductGrid, ProductGridSkeleton } from "./product-card";
import { getShop, searchProducts } from "../api";
import { parseSearch, searchHref, toProductsQuery } from "../search-params";

const PAGE_SIZE = 24;

export async function ShopView({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const shop = await getShop((await params).id);
  if (!shop) notFound();
  const { page } = parseSearch(await searchParams);
  const state = { shopId: shop.id, sort: "newest" as const, page, attrs: {} };
  const results = await searchProducts(toProductsQuery(state, PAGE_SIZE));
  const joined = new Intl.DateTimeFormat("vi-VN", { month: "2-digit", year: "numeric" }).format(new Date(shop.createdAt));

  return (
    <div className="space-y-4">
      <header className="flex items-center gap-4 rounded border border-zinc-200 bg-white p-4 sm:p-5">
        <span aria-hidden className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand">
          <Store className="size-7" strokeWidth={1.75} />
        </span>
        <div>
          <h1 className="text-lg font-semibold text-zinc-900">{shop.name}</h1>
          <p className="text-sm text-zinc-600">
            <span className="tabular-nums">{results.total}</span> sản phẩm · Tham gia {joined}
          </p>
        </div>
      </header>

      {results.items.length === 0 ? (
        <p className="rounded border border-zinc-200 bg-white px-4 py-14 text-center text-sm text-zinc-600">Shop chưa có sản phẩm nào đang bán.</p>
      ) : (
        <>
          <ProductGrid products={results.items} priorityCount={6} />
          <Pagination page={page} pages={Math.ceil(results.total / PAGE_SIZE)} href={(n) => searchHref(state, { page: n }, `/shops/${shop.id}`)} />
        </>
      )}
    </div>
  );
}

export function ShopViewSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-24 rounded border border-zinc-200 bg-white" />
      <ProductGridSkeleton count={12} />
    </div>
  );
}
