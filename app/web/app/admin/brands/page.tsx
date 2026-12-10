import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandManager, ManagerSkeleton } from "@/features/admin/components/taxonomy-managers";

export const metadata: Metadata = { title: "Thương hiệu" };

export default function AdminBrandsPage() {
  return (
    <Suspense fallback={<ManagerSkeleton />}>
      <BrandManager />
    </Suspense>
  );
}
