import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryManager, ManagerSkeleton } from "@/features/admin/components/taxonomy-managers";

export const metadata: Metadata = { title: "Danh mục" };

export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={<ManagerSkeleton />}>
      <CategoryManager />
    </Suspense>
  );
}
