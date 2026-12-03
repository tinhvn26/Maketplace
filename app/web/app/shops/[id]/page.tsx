import type { Metadata } from "next";
import { Suspense } from "react";
import { getShop } from "@/features/catalog/api";
import { ShopView, ShopViewSkeleton } from "@/features/catalog/components/shop-view";

export async function generateMetadata({ params }: PageProps<"/shops/[id]">): Promise<Metadata> {
  const shop = await getShop((await params).id);
  return { title: shop?.name ?? "Không tìm thấy shop" };
}

export default function ShopPage({ params, searchParams }: PageProps<"/shops/[id]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:py-6">
      <Suspense fallback={<ShopViewSkeleton />}>
        <ShopView params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
