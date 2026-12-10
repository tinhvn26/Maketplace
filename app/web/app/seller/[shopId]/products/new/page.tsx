import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Suspense } from "react";
import { getBrands, getCategoryTree } from "@/features/catalog/api";
import { categoryGroups } from "@/features/seller/products";
import { ProductForm } from "@/features/seller/components/product-form";
import { Alert, Card } from "@/shared/ui/ui";

export const metadata: Metadata = { title: "Thêm sản phẩm" };

export default function NewProductPage(props: PageProps<"/seller/[shopId]/products/new">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="h-96 rounded-lg bg-white shadow-sm" />}>
      <NewProduct {...props} />
    </Suspense>
  );
}

async function NewProduct({ params }: PageProps<"/seller/[shopId]/products/new">) {
  const [{ shopId }, tree, brands] = await Promise.all([params, getCategoryTree(), getBrands()]);
  return (
    <div className="space-y-4">
      <Link href={`/seller/${shopId}/products`} className="inline-flex min-h-10 items-center gap-1 text-sm text-zinc-700 hover:text-brand">
        <ChevronLeft aria-hidden className="size-4" strokeWidth={1.75} />
        Sản phẩm
      </Link>
      <Card title="Thêm sản phẩm" description="Tạo bản nháp trước, sau đó thêm ảnh và phân loại rồi gửi duyệt.">
        {tree.length === 0 ? (
          <Alert tone="info">Sàn chưa có danh mục nào nên chưa đăng được sản phẩm. Quản trị viên cần tạo danh mục trước.</Alert>
        ) : (
          <ProductForm shopId={shopId} categories={categoryGroups(tree)} brands={brands.map(({ id, name }) => ({ id, name }))} />
        )}
      </Card>
    </div>
  );
}
