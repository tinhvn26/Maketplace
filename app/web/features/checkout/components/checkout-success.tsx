import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { buttonClass } from "@/shared/ui/ui";
import { formatVnd } from "@/shared/lib/money";
import { listMyOrders } from "@/features/orders/api";
import { ORDER_STATUS_LABEL } from "@/features/orders/orders";

export async function CheckoutSuccess({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { checkout } = await searchParams;
  // The newest orders come first, and a checkout has at most one order per shop.
  const result = await listMyOrders({ limit: 20 });
  const orders = result.ok ? result.data.items.filter((order) => order.checkoutId === checkout) : [];

  return (
    <div className="rounded border border-zinc-200 bg-white p-6 text-center sm:p-8">
      <CircleCheck aria-hidden className="mx-auto size-12 text-green-600" strokeWidth={1.75} />
      <h1 className="mt-3 text-xl font-semibold text-zinc-900">Đặt hàng thành công</h1>
      <p className="mt-1 text-sm text-zinc-600">Người bán sẽ xác nhận đơn sớm. Bạn thanh toán khi nhận hàng.</p>

      {orders.length > 0 ? (
        <ul className="mt-6 divide-y divide-zinc-100 rounded border border-zinc-200 text-left">
          {orders.map((order) => (
            <li key={order.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <div className="text-sm">
                <p className="font-medium text-zinc-900">
                  Đơn #{order.id.slice(0, 8).toUpperCase()} · {order.lines.length} sản phẩm
                </p>
                <p className="text-zinc-600">{ORDER_STATUS_LABEL[order.status]}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-semibold text-brand tabular-nums">{formatVnd(order.subtotalAmount)}</span>
                <Link href={`/account/orders/${order.id}`} className="text-sm font-medium text-brand hover:underline">
                  Xem đơn
                </Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-sm text-zinc-600">
          Xem các đơn vừa đặt trong{" "}
          <Link href="/account/orders" className="font-medium text-brand hover:underline">
            Đơn mua
          </Link>
          .
        </p>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/account/orders" className={buttonClass("outline")}>
          Đơn mua của tôi
        </Link>
        <Link href="/" className={buttonClass("primary")}>
          Tiếp tục mua sắm
        </Link>
      </div>
    </div>
  );
}
