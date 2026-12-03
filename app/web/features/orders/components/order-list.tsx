import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { Pagination } from "@/shared/ui/pagination";
import { getShop } from "@/features/catalog/api";
import { formatVnd } from "@/shared/lib/money";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, orderErrorMessage, type OrderStatus } from "../orders";
import { listMyOrders } from "../api";
import { formatDateTime, OrderLines, orderNumber, ShopLabel, StatusBadge } from "./order-parts";

const PAGE_SIZE = 10;

function href(status: OrderStatus | undefined, page = 1) {
  const query = new URLSearchParams();
  if (status) query.set("status", status);
  if (page > 1) query.set("page", String(page));
  const text = query.toString();
  return text ? `/account/orders?${text}` : "/account/orders";
}

export async function OrderList({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const rawStatus = typeof params.status === "string" ? params.status : undefined;
  const status = (ORDER_STATUSES as readonly string[]).includes(rawStatus ?? "") ? (rawStatus as OrderStatus) : undefined;
  const page = Math.min(500, Math.max(1, Number.parseInt(typeof params.page === "string" ? params.page : "1", 10) || 1));

  const result = await listMyOrders({ status, page, limit: PAGE_SIZE });
  const shopIds = result.ok ? [...new Set(result.data.items.map((order) => order.shopId).filter((id): id is string => id !== null))] : [];
  const shops = new Map((await Promise.all(shopIds.map(getShop))).filter((shop) => shop !== null).map((shop) => [shop.id, shop.name]));

  return (
    <div className="space-y-3">
      <h1 className="sr-only">Đơn mua</h1>
      <nav aria-label="Lọc theo trạng thái" className="flex overflow-x-auto rounded border border-zinc-200 bg-white">
        {[undefined, ...ORDER_STATUSES].map((value) => (
          <Link
            key={value ?? "all"}
            href={href(value)}
            aria-current={value === status ? "page" : undefined}
            className={`shrink-0 grow border-b-2 px-4 py-3 text-center text-sm whitespace-nowrap transition-colors duration-150 motion-reduce:transition-none ${
              value === status ? "border-brand font-medium text-brand" : "border-transparent text-zinc-700 hover:text-brand"
            }`}
          >
            {value ? ORDER_STATUS_LABEL[value] : "Tất cả"}
          </Link>
        ))}
      </nav>

      {!result.ok ? (
        <p role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {orderErrorMessage(result)}
        </p>
      ) : result.data.items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded border border-zinc-200 bg-white px-4 py-14 text-center">
          <ClipboardList aria-hidden className="size-10 text-zinc-300" strokeWidth={1.75} />
          <p className="text-sm text-zinc-600">{status ? "Chưa có đơn nào ở trạng thái này." : "Chưa có đơn nào."}</p>
          {!status && (
            <Link href="/" className="text-sm font-medium text-brand hover:underline">
              Bắt đầu mua sắm
            </Link>
          )}
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {result.data.items.map((order) => (
              <li key={order.id} className="rounded border border-zinc-200 bg-white">
                <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-4 py-3">
                  <ShopLabel name={order.shopId ? (shops.get(order.shopId) ?? "Shop") : "Marketplate"} />
                  <StatusBadge status={order.status} />
                </div>
                <div className="px-4">
                  <OrderLines order={order} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 px-4 py-3">
                  <p className="text-sm text-zinc-500">
                    Đơn {orderNumber(order.id)} · {formatDateTime(order.createdAt)}
                  </p>
                  <div className="flex items-center gap-4">
                    <p className="text-sm text-zinc-700">
                      Thành tiền: <span className="text-base font-semibold text-brand tabular-nums">{formatVnd(order.subtotalAmount)}</span>
                    </p>
                    <Link href={`/account/orders/${order.id}`} className="inline-flex min-h-10 items-center rounded border border-zinc-300 px-4 text-sm font-medium text-zinc-800 hover:border-brand hover:text-brand">
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={page} pages={result.data.pages} href={(n) => href(status, n)} />
        </>
      )}
    </div>
  );
}

export function OrderListSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <div className="h-12 rounded border border-zinc-200 bg-white" />
      {[0, 1].map((index) => (
        <div key={index} className="h-44 rounded border border-zinc-200 bg-white" />
      ))}
    </div>
  );
}
