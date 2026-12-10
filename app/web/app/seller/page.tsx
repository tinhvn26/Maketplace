import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopPicker } from "@/features/seller/components/shop-picker";

export const metadata: Metadata = { title: "Kênh người bán" };

export default function SellerPage() {
  return (
    <div className="px-4 py-6">
      <Suspense fallback={<div aria-busy="true" className="mx-auto h-72 max-w-xl rounded-lg bg-white" />}>
        <ShopPicker />
      </Suspense>
    </div>
  );
}
