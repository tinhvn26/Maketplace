import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronLeft, MapPin } from "lucide-react";
import { getShop } from "@/features/catalog/api";
import { formatVnd } from "@/shared/lib/money";
import { Stars } from "@/shared/ui/stars";
import { CANCELLED_BY_LABEL } from "../orders";
import { getMyOrder, getMyOrderReviews } from "../api";
import { formatDateTime, LineImage, OrderLines, orderNumber, ShopLabel, StatusBadge } from "./order-parts";
import { CancelOrder } from "./cancel-order";
import { ReviewLine } from "./review-line";

export async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getMyOrder(id);
  if (!order) notFound();
  const [shop, reviews] = await Promise.all([
    order.shopId ? getShop(order.shopId) : null,
    order.status === "DELIVERED" ? getMyOrderReviews(order.id) : [],
  ]);

  const steps = [
    { label: "Đã đặt hàng", at: order.createdAt },
    { label: "Người bán xác nhận", at: order.confirmedAt },
    { label: "Đang giao", at: order.shippedAt },
    { label: "Đã giao", at: order.deliveredAt },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Link href="/account/orders" className="inline-flex min-h-10 items-center gap-1 text-sm text-zinc-700 hover:text-brand">
          <ChevronLeft aria-hidden className="size-4" strokeWidth={1.75} />
          Đơn mua
        </Link>
        <p className="text-sm text-zinc-500">Đơn {orderNumber(order.id)}</p>
      </div>

      <section aria-labelledby="order-status" className="rounded border border-zinc-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 id="order-status" className="font-semibold text-zinc-900">
            Trạng thái đơn hàng
          </h1>
          <StatusBadge status={order.status} />
        </div>
        {order.status === "CANCELLED" ? (
          <div className="rounded bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
            <p>
              Đã huỷ bởi <span className="font-medium text-zinc-900">{CANCELLED_BY_LABEL[order.cancelledBy ?? ""] ?? "hệ thống"}</span>
              {order.cancelledAt && <> lúc {formatDateTime(order.cancelledAt)}</>}.
            </p>
            {order.cancelReason && <p className="mt-1">Lý do: {order.cancelReason}</p>}
          </div>
        ) : (
          <ol className="grid gap-3 sm:grid-cols-4">
            {steps.map((step) => (
              <li key={step.label} className={`flex items-start gap-2 sm:flex-col ${step.at ? "" : "opacity-50"}`}>
                <span
                  aria-hidden
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full border-2 ${step.at ? "border-green-600 bg-green-600 text-white" : "border-zinc-300 text-transparent"}`}
                >
                  <Check className="size-4" strokeWidth={2} />
                </span>
                <span className="text-sm">
                  <span className="block font-medium text-zinc-900">{step.label}</span>
                  <span className="text-zinc-500">{step.at ? formatDateTime(step.at) : "Chưa tới"}</span>
                </span>
              </li>
            ))}
          </ol>
        )}
        {order.status === "PLACED" && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
            <p className="text-sm text-zinc-600">Bạn có thể huỷ đơn khi người bán chưa xác nhận.</p>
            <CancelOrder orderId={order.id} version={order.version} />
          </div>
        )}
      </section>

      <section aria-labelledby="address-heading" className="rounded border border-zinc-200 bg-white p-4 sm:p-5">
        <h2 id="address-heading" className="mb-2 flex items-center gap-2 font-semibold text-zinc-900">
          <MapPin aria-hidden className="size-4 text-brand" strokeWidth={1.75} />
          Địa chỉ nhận hàng
        </h2>
        <p className="text-sm text-zinc-900">
          {order.shippingAddress.recipientName} · <span className="tabular-nums">{order.shippingAddress.phoneNumber}</span>
        </p>
        <p className="text-sm text-zinc-600">{order.shippingAddress.addressLine}</p>
        {order.note && <p className="mt-2 text-sm text-zinc-600">Ghi chú: {order.note}</p>}
      </section>

      <section aria-label="Sản phẩm" className="rounded border border-zinc-200 bg-white">
        <div className="border-b border-zinc-100 px-4 py-3">
          {shop ? (
            <Link href={`/shops/${shop.id}`} className="hover:text-brand">
              <ShopLabel name={shop.name} />
            </Link>
          ) : (
            <ShopLabel name={order.shopId ? "Shop" : "Marketplate"} />
          )}
        </div>
        <div className="px-4">
          <OrderLines order={order} />
        </div>
        <dl className="space-y-1 border-t border-zinc-100 px-4 py-3 text-sm">
          <div className="flex justify-between text-zinc-600">
            <dt>Phí vận chuyển</dt>
            <dd>Miễn phí</dd>
          </div>
          <div className="flex items-baseline justify-between">
            <dt className="text-zinc-700">Thành tiền</dt>
            <dd className="text-lg font-semibold text-brand tabular-nums">{formatVnd(order.subtotalAmount)}</dd>
          </div>
          <div className="flex justify-between text-zinc-600">
            <dt>Thanh toán</dt>
            <dd>Khi nhận hàng (COD)</dd>
          </div>
        </dl>
      </section>

      {order.status === "DELIVERED" && (
        <section aria-labelledby="review-heading" className="rounded border border-zinc-200 bg-white p-4 sm:p-5">
          <h2 id="review-heading" className="font-semibold text-zinc-900">
            Đánh giá sản phẩm
          </h2>
          <ul className="divide-y divide-zinc-100">
            {order.lines.map((line) => {
              const review = reviews.find((item) => item.variantId === line.variantId);
              return (
                <li key={line.variantId} className="flex flex-wrap items-start gap-3 py-3 text-sm">
                  <LineImage url={line.imageUrl} />
                  <div className="min-w-0 flex-1">
                    <p className="text-zinc-900">{line.productName}</p>
                    <p className="text-zinc-500">{line.variantName}</p>
                    {review?.comment && <p className="mt-1 whitespace-pre-line text-zinc-700">{review.comment}</p>}
                  </div>
                  {review ? <Stars rating={review.rating} /> : <ReviewLine orderId={order.id} line={line} />}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
