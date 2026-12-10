import Link from "next/link";
import { ChevronLeft, ClipboardList, MapPin, Store } from "lucide-react";
import type { ApiResult } from "@/shared/api/client";
import { formatVnd } from "@/shared/lib/money";
import { Pagination } from "@/shared/ui/pagination";
import { cancelManagedOrder } from "../manage-actions";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, orderErrorMessage, type Order, type OrderPage, type OrderStatus } from "../orders";
import { CancelOrder } from "./cancel-order";
import { formatDateTime, OrderLines, orderNumber, OrderProgress, StatusBadge } from "./order-parts";
import { OrderStep } from "./order-step";

/** Who handles the orders: a seller for one shop, or an administrator for every shop. */
export type OrderScope = { kind: "seller"; shopId: string } | { kind: "admin" };

const basePath = (scope: OrderScope) => (scope.kind === "seller" ? `/seller/${scope.shopId}/orders` : "/admin/orders");
// Hidden fields that tell manage-actions.ts which API path to call.
const scopeFields = (scope: OrderScope): Record<string, string> => (scope.kind === "seller" ? { scope: "seller", shopId: scope.shopId } : { scope: "admin" });
const open = (status: OrderStatus) => status === "PLACED" || status === "CONFIRMED" || status === "SHIPPED";

export function ManagedOrderList({
  scope,
  result,
  status,
  page,
  query = {},
  shopName,
}: {
  scope: OrderScope;
  result: ApiResult<OrderPage>;
  status?: OrderStatus;
  page: number;
  /** Extra filters to keep in the tab and page links. */
  query?: Record<string, string>;
  /** Set for lists that mix shops. */
  shopName?: (shopId: string | null) => string;
}) {
  const href = (value: OrderStatus | undefined, n = 1) => {
    const params = new URLSearchParams(query);
    if (value) params.set("status", value);
    if (n > 1) params.set("page", String(n));
    const text = params.toString();
    return `${basePath(scope)}${text ? `?${text}` : ""}`;
  };

  return (
    <div className="space-y-3">
      <nav aria-label="Lọc theo trạng thái" className="flex overflow-x-auto rounded border border-zinc-200 bg-white">
        {[undefined, ...ORDER_STATUSES].map((value) => (
          <Link
            key={value ?? "all"}
            href={href(value)}
            aria-current={value === status ? "page" : undefined}
            className={`shrink-0 grow border-b-2 px-4 py-3 text-center text-sm whitespace-nowrap ${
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
          <p className="text-sm text-zinc-600">{status ? "Không có đơn nào ở trạng thái này." : "Chưa có đơn nào."}</p>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {result.data.items.map((order) => (
              <li key={order.id} className="rounded border border-zinc-200 bg-white">
                <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-4 py-3">
                  <p className="min-w-0 text-sm text-zinc-700">
                    {shopName && (
                      <span className="mr-2 inline-flex items-center gap-1 font-semibold text-zinc-900">
                        <Store aria-hidden className="size-4 text-zinc-500" strokeWidth={1.75} />
                        {shopName(order.shopId)} ·
                      </span>
                    )}
                    <span className={shopName ? "" : "font-semibold text-zinc-900"}>{order.shippingAddress.recipientName}</span> · {formatDateTime(order.createdAt)}
                  </p>
                  <StatusBadge status={order.status} />
                </div>
                <div className="px-4">
                  <OrderLines order={order} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 px-4 py-3">
                  <p className="text-sm text-zinc-500">Đơn {orderNumber(order.id)}</p>
                  <div className="flex items-center gap-4">
                    <p className="text-sm text-zinc-700">
                      Thành tiền: <span className="text-base font-semibold text-brand tabular-nums">{formatVnd(order.subtotalAmount)}</span>
                    </p>
                    <Link
                      href={`${basePath(scope)}/${order.id}`}
                      className="inline-flex min-h-10 items-center rounded border border-zinc-300 px-4 text-sm font-medium text-zinc-800 hover:border-brand hover:text-brand"
                    >
                      {open(order.status) ? "Xử lý" : "Xem chi tiết"}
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

export function ManagedOrderDetail({ scope, order, shopName }: { scope: OrderScope; order: Order; shopName?: string }) {
  const cancellable = order.status === "PLACED" || order.status === "CONFIRMED";
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Link href={basePath(scope)} className="inline-flex min-h-10 items-center gap-1 text-sm text-zinc-700 hover:text-brand">
          <ChevronLeft aria-hidden className="size-4" strokeWidth={1.75} />
          Đơn hàng
        </Link>
        <p className="text-sm text-zinc-500">
          {shopName && `${shopName} · `}Đơn {orderNumber(order.id)}
        </p>
      </div>

      <section aria-labelledby="order-status" className="rounded border border-zinc-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 id="order-status" className="font-semibold text-zinc-900">
            Trạng thái đơn hàng
          </h1>
          <StatusBadge status={order.status} />
        </div>
        <OrderProgress order={order} />
        {open(order.status) && (
          <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-zinc-100 pt-4">
            <OrderStep fields={scopeFields(scope)} orderId={order.id} version={order.version} status={order.status} />
            {cancellable && <CancelOrder orderId={order.id} version={order.version} action={cancelManagedOrder} fields={scopeFields(scope)} reasonRequired />}
          </div>
        )}
      </section>

      <section aria-labelledby="recipient-heading" className="rounded border border-zinc-200 bg-white p-4 sm:p-5">
        <h2 id="recipient-heading" className="mb-2 flex items-center gap-2 font-semibold text-zinc-900">
          <MapPin aria-hidden className="size-4 text-brand" strokeWidth={1.75} />
          Giao tới
        </h2>
        <p className="text-sm text-zinc-900">
          {order.shippingAddress.recipientName} ·{" "}
          <a href={`tel:${order.shippingAddress.phoneNumber}`} className="text-brand tabular-nums hover:underline">
            {order.shippingAddress.phoneNumber}
          </a>
        </p>
        <p className="text-sm text-zinc-600">{order.shippingAddress.addressLine}</p>
        {order.note && <p className="mt-2 text-sm text-zinc-600">Ghi chú của người mua: {order.note}</p>}
      </section>

      <section aria-label="Sản phẩm" className="rounded border border-zinc-200 bg-white">
        <div className="px-4">
          <OrderLines order={order} />
        </div>
        <dl className="space-y-1 border-t border-zinc-100 px-4 py-3 text-sm">
          <div className="flex items-baseline justify-between">
            <dt className="text-zinc-700">Thu của người mua</dt>
            <dd className="text-lg font-semibold text-brand tabular-nums">{formatVnd(order.subtotalAmount)}</dd>
          </div>
          <div className="flex justify-between text-zinc-600">
            <dt>Thanh toán</dt>
            <dd>Tiền mặt khi giao (COD)</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

/** Reads ?status=&page= leniently, as both order lists do. */
export function orderListParams(raw: Record<string, string | string[] | undefined>) {
  const status = ORDER_STATUSES.find((value) => value === raw.status);
  const page = Math.min(500, Math.max(1, Number.parseInt(typeof raw.page === "string" ? raw.page : "1", 10) || 1));
  return { status, page };
}
