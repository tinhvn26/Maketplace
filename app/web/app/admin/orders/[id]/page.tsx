import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOrderDetail } from "@/features/admin/components/admin-orders";

export const metadata: Metadata = { title: "Xử lý đơn hàng" };

async function Order({ params }: PageProps<"/admin/orders/[id]">) {
  return <AdminOrderDetail orderId={(await params).id} />;
}

export default function AdminOrderPage(props: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 rounded border border-zinc-200 bg-white" aria-busy="true" />}>
      <Order {...props} />
    </Suspense>
  );
}
