import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetail } from "@/features/orders/components/order-detail";

export const metadata: Metadata = { title: "Chi tiết đơn hàng" };

export default function OrderPage({ params }: PageProps<"/account/orders/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 rounded border border-zinc-200 bg-white" aria-busy="true" />}>
      <OrderDetail params={params} />
    </Suspense>
  );
}
