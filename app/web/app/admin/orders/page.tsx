import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOrderList } from "@/features/admin/components/admin-orders";
import { OrderListSkeleton } from "@/features/orders/components/order-list";

export const metadata: Metadata = { title: "Đơn hàng toàn sàn" };

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <Suspense fallback={<OrderListSkeleton />}>
      <AdminOrderList searchParams={searchParams} />
    </Suspense>
  );
}
