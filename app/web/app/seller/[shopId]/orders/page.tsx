import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderListSkeleton } from "@/features/orders/components/order-list";
import { ShopOrderList } from "@/features/seller/components/shop-orders";

export const metadata: Metadata = { title: "Đơn hàng của shop" };

async function Orders({ params, searchParams }: PageProps<"/seller/[shopId]/orders">) {
  return <ShopOrderList shopId={(await params).shopId} searchParams={searchParams} />;
}

export default function SellerOrdersPage(props: PageProps<"/seller/[shopId]/orders">) {
  return (
    <Suspense fallback={<OrderListSkeleton />}>
      <Orders {...props} />
    </Suspense>
  );
}
