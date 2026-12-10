import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductEditor, ProductEditorSkeleton } from "@/features/seller/components/product-editor";

export const metadata: Metadata = { title: "Sửa sản phẩm" };

async function Editor({ params }: PageProps<"/seller/[shopId]/products/[id]">) {
  const { shopId, id } = await params;
  return <ProductEditor shopId={shopId} productId={id} />;
}

export default function SellerProductPage(props: PageProps<"/seller/[shopId]/products/[id]">) {
  return (
    <Suspense fallback={<ProductEditorSkeleton />}>
      <Editor {...props} />
    </Suspense>
  );
}
