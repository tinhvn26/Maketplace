import type { Metadata } from "next";
import { Suspense } from "react";
import { ManagerSkeleton } from "@/features/admin/components/taxonomy-managers";
import { ShopManager } from "@/features/admin/components/people-managers";

export const metadata: Metadata = { title: "Shop" };

export default function AdminShopsPage({ searchParams }: PageProps<"/admin/shops">) {
  return (
    <Suspense fallback={<ManagerSkeleton />}>
      <ShopManager searchParams={searchParams} />
    </Suspense>
  );
}
