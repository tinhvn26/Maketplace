import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopOrderDetail } from "@/features/seller/components/shop-orders";

export const metadata: Metadata = { title: "Xử lý đơn hàng" };

async function Order({ params }: PageProps<"/seller/[shopId]/orders/[id]">) {
  const { shopId, id } = await params;
  return <ShopOrderDetail shopId={shopId} orderId={id} />;
}

export default function SellerOrderPage(props: PageProps<"/seller/[shopId]/orders/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 rounded border border-zinc-200 bg-white" aria-busy="true" />}>
      <Order {...props} />
    </Suspense>
  );
}
