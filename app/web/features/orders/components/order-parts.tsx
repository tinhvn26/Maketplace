import Image from "next/image";
import { ImageOff, Store } from "lucide-react";
import { formatVnd } from "@/shared/lib/money";
import { ORDER_STATUS_LABEL, type Order, type OrderStatus } from "../orders";

const statusTones: Record<OrderStatus, string> = {
  PLACED: "bg-amber-50 text-amber-800 ring-amber-200",
  CONFIRMED: "bg-sky-50 text-sky-800 ring-sky-200",
  SHIPPED: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  DELIVERED: "bg-green-50 text-green-800 ring-green-200",
  CANCELLED: "bg-zinc-100 text-zinc-700 ring-zinc-200",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-flex shrink-0 items-center rounded px-2 py-0.5 text-xs font-medium ring-1 ${statusTones[status]}`}>{ORDER_STATUS_LABEL[status]}</span>;
}

export function ShopLabel({ name }: { name: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-zinc-900">
      <Store aria-hidden className="size-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
      <span className="truncate">{name}</span>
    </span>
  );
}

export function LineImage({ url }: { url: string | null }) {
  return (
    <span className="relative size-14 shrink-0 overflow-hidden rounded border border-zinc-200 bg-zinc-50">
      {url ? <Image src={url} alt="" fill sizes="56px" className="object-cover" /> : <ImageOff aria-hidden className="absolute inset-0 m-auto size-5 text-zinc-300" strokeWidth={1.75} />}
    </span>
  );
}

export function OrderLines({ order }: { order: Order }) {
  return (
    <ul className="divide-y divide-zinc-100">
      {order.lines.map((line) => (
        <li key={line.variantId} className="flex items-start gap-3 py-2.5 text-sm">
          <LineImage url={line.imageUrl} />
          <div className="min-w-0 flex-1">
            <p className="text-zinc-900">{line.productName}</p>
            <p className="text-zinc-500">
              {line.variantName} · ×<span className="tabular-nums">{line.quantity}</span>
            </p>
          </div>
          <span className="shrink-0 text-zinc-900 tabular-nums">{formatVnd(line.lineTotalAmount)}</span>
        </li>
      ))}
    </ul>
  );
}

export const formatDateTime = (value: string) => new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));

export const orderNumber = (id: string) => `#${id.slice(0, 8).toUpperCase()}`;
