"use client";

import { useActionState } from "react";
import type { OrderStatus } from "../orders";
import { FormMessage, SubmitButton } from "@/shared/ui/form";
import { advanceOrder } from "../manage-actions";

// The step that follows each status; DELIVERED and CANCELLED have none.
const NEXT: Partial<Record<OrderStatus, { op: string; label: string; hint: string }>> = {
  PLACED: { op: "confirm", label: "Xác nhận đơn", hint: "Xác nhận khi bạn chắc chắn giao được. Sau đó người mua không tự huỷ được nữa." },
  CONFIRMED: { op: "ship", label: "Giao cho vận chuyển", hint: "Hàng được trừ khỏi kho khi chuyển sang đang giao." },
  SHIPPED: { op: "deliver", label: "Đã giao xong", hint: "Đánh dấu khi người mua đã nhận hàng. Họ có thể đánh giá sau đó." },
};

/** `fields` says whose order it is: the scope and, for a seller, the shop (see manage-actions.ts). */
export function OrderStep({ fields, orderId, version, status }: { fields: Record<string, string>; orderId: string; version: number; status: OrderStatus }) {
  const [state, action] = useActionState(advanceOrder, {});
  const next = NEXT[status];
  if (!next) return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-2">
      <FormMessage state={state} />
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="version" value={version} />
      <input type="hidden" name="op" value={next.op} />
      <p className="text-sm text-zinc-600">{next.hint}</p>
      <SubmitButton className="w-full sm:w-auto">{next.label}</SubmitButton>
    </form>
  );
}
