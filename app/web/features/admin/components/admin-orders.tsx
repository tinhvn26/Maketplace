import Link from "next/link";
import { notFound } from "next/navigation";
import { getShop } from "@/features/catalog/api";
import { ManagedOrderDetail, ManagedOrderList, orderListParams } from "@/features/orders/components/managed-orders";
import { getAdminOrder, listAdminOrders } from "../api";

const PAGE_SIZE = 10;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Shop names for the orders shown; suspended shops are hidden from the public read, so they get a plain label. */
async function shopNames(ids: (string | null)[]) {
  const shops = await Promise.all([...new Set(ids.filter((id): id is string => id !== null))].map((id) => getShop(id)));
  const names = new Map(shops.filter((shop) => shop !== null).map((shop) => [shop.id, shop.name]));
  return (id: string | null) => (id === null ? "Marketplate" : (names.get(id) ?? "Shop đang bị khoá"));
}

export async function AdminOrderList({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const { status, page } = orderListParams(raw);
  // The API takes a shop id or "platform" for orders of the platform's own products.
  const shopId = typeof raw.shopId === "string" && (UUID.test(raw.shopId) || raw.shopId === "platform") ? raw.shopId : undefined;
  const result = await listAdminOrders({ status, shopId, page, limit: PAGE_SIZE });
  const name = await shopNames(result.ok ? result.data.items.map((order) => order.shopId) : []);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-lg font-semibold text-zinc-900">
          Đơn hàng{shopId && ` · ${name(shopId === "platform" ? null : shopId)}`}
        </h1>
        {shopId && (
          <Link href="/admin/orders" className="text-sm text-brand hover:underline">
            Xem đơn của mọi shop
          </Link>
        )}
      </div>
      <ManagedOrderList scope={{ kind: "admin" }} result={result} status={status} page={page} query={shopId ? { shopId } : {}} shopName={name} />
    </div>
  );
}

export async function AdminOrderDetail({ orderId }: { orderId: string }) {
  const order = await getAdminOrder(orderId);
  if (!order) notFound();
  const name = await shopNames([order.shopId]);
  return <ManagedOrderDetail scope={{ kind: "admin" }} order={order} shopName={name(order.shopId)} />;
}
