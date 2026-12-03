import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderList, OrderListSkeleton } from "@/features/orders/components/order-list";

export const metadata: Metadata = { title: "Đơn mua" };

export default function OrdersPage({ searchParams }: PageProps<"/account/orders">) {
  return (
    <Suspense fallback={<OrderListSkeleton />}>
      <OrderList searchParams={searchParams} />
    </Suspense>
  );
}
