import type { Metadata } from "next";
import { Suspense } from "react";
import { InventorySkeleton, InventoryView } from "@/features/seller/components/inventory-view";

export const metadata: Metadata = { title: "Kho hàng" };

async function Inventory({ params, searchParams }: PageProps<"/seller/[shopId]/inventory">) {
  return <InventoryView shopId={(await params).shopId} searchParams={searchParams} />;
}

export default function SellerInventoryPage(props: PageProps<"/seller/[shopId]/inventory">) {
  return (
    <Suspense fallback={<InventorySkeleton />}>
      <Inventory {...props} />
    </Suspense>
  );
}
