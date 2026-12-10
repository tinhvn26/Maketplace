import { notFound } from "next/navigation";
import { ManagedOrderDetail, ManagedOrderList, orderListParams } from "@/features/orders/components/managed-orders";
import { getShopOrder, listShopOrders } from "../api";

const PAGE_SIZE = 10;

export async function ShopOrderList({ shopId, searchParams }: { shopId: string; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { status, page } = orderListParams(await searchParams);
  const result = await listShopOrders(shopId, { status, page, limit: PAGE_SIZE });
  return (
    <div className="space-y-3">
      <h1 className="text-lg font-semibold text-zinc-900">Đơn hàng</h1>
      <ManagedOrderList scope={{ kind: "seller", shopId }} result={result} status={status} page={page} />
    </div>
  );
}

export async function ShopOrderDetail({ shopId, orderId }: { shopId: string; orderId: string }) {
  const order = await getShopOrder(shopId, orderId);
  if (!order) notFound();
  return <ManagedOrderDetail scope={{ kind: "seller", shopId }} order={order} />;
}
