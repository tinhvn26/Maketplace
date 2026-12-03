import { Suspense } from "react";
import { CategoryStrip } from "@/features/catalog/components/category-strip";
import { ProductFeed } from "@/features/catalog/components/product-feed";
import { Alert } from "@/shared/ui/ui";

async function DeletedNotice({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const { deleted } = await searchParams;
  return deleted === "1" ? <Alert tone="success">Tài khoản của bạn đã được xoá.</Alert> : null;
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-4 sm:py-6">
      <Suspense fallback={null}>
        <DeletedNotice searchParams={searchParams} />
      </Suspense>
      <CategoryStrip />
      <ProductFeed />
    </div>
  );
}
