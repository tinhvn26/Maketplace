import type { Metadata } from "next";
import { Suspense } from "react";
import { getProduct } from "@/features/catalog/api";
import { ProductView, ProductViewSkeleton } from "@/features/catalog/components/product-view";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Không tìm thấy sản phẩm" };
  const description = product.description.replace(/\s+/g, " ").slice(0, 160);
  return {
    title: product.name,
    description,
    openGraph: { title: product.name, description, images: product.images[0] ? [product.images[0].url] : [] },
  };
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:py-6">
      <Suspense fallback={<ProductViewSkeleton />}>
        <ProductView params={params} />
      </Suspense>
    </div>
  );
}
