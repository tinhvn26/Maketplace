import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductList, ProductListSkeleton } from "@/features/seller/components/product-list";

export const metadata: Metadata = { title: "Sản phẩm của shop" };

async function Products({ params, searchParams }: PageProps<"/seller/[shopId]/products">) {
  return <ProductList shopId={(await params).shopId} searchParams={searchParams} />;
}

export default function SellerProductsPage(props: PageProps<"/seller/[shopId]/products">) {
  return (
    <Suspense fallback={<ProductListSkeleton />}>
      <Products {...props} />
    </Suspense>
  );
}
