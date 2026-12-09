import { Suspense } from "react";
import { CategoryMenu, CategoryStrip } from "@/features/catalog/components/category-strip";
import { ProductFeed } from "@/features/catalog/components/product-feed";
import { Commitments } from "@/features/policies/components/commitments";
import { Alert } from "@/shared/ui/ui";

async function DeletedNotice({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const { deleted } = await searchParams;
  return deleted === "1" ? <Alert tone="success">Tài khoản của bạn đã được xoá.</Alert> : null;
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:py-6 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-4">
      <CategoryMenu />
      <div className="space-y-4 lg:col-start-2">
        <Suspense fallback={null}>
          <DeletedNotice searchParams={searchParams} />
        </Suspense>
        <CategoryStrip />
        <Commitments />
        <ProductFeed />
      </div>
    </div>
  );
}
