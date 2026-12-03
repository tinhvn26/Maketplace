"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormMessage, SubmitButton } from "@/shared/ui/form";
import { buttonClass } from "@/shared/ui/ui";
import { cancelOrder } from "../actions";
import type { FormState } from "@/shared/lib/form-state";

export function CancelOrder({ orderId, version }: { orderId: string; version: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [state, action] = useActionState<FormState, FormData>(cancelOrder, {});

  useEffect(() => {
    if (state.success) dialog.current?.close();
  }, [state]);

  return (
    <>
      <button ref={opener} type="button" onClick={() => dialog.current?.showModal()} className={buttonClass("outline")}>
        Huỷ đơn
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="cancel-title"
        onClose={() => opener.current?.focus()}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-md bg-white p-0 shadow-lg backdrop:bg-black/40"
      >
        <form action={action} className="space-y-4 p-5">
          <h2 id="cancel-title" className="text-lg font-semibold text-zinc-900">
            Huỷ đơn hàng?
          </h2>
          <p className="text-sm text-zinc-600">Hàng sẽ được trả về kho. Bạn không thể khôi phục đơn sau khi huỷ.</p>
          <input type="hidden" name="orderId" value={orderId} />
          <input type="hidden" name="version" value={version} />
          <div className="space-y-1.5">
            <label htmlFor="cancel-reason" className="block text-sm font-medium text-zinc-700">
              Lý do (không bắt buộc)
            </label>
            <textarea
              id="cancel-reason"
              name="reason"
              rows={3}
              maxLength={200}
              defaultValue={state.values?.reason}
              className="block w-full rounded-md border border-zinc-300 px-3 py-2 text-base focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
            />
          </div>
          <FormMessage state={state.success ? {} : state} />
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => dialog.current?.close()} className={buttonClass("outline")}>
              Giữ đơn
            </button>
            <SubmitButton tone="danger" className="">
              Xác nhận huỷ
            </SubmitButton>
          </div>
        </form>
      </dialog>
    </>
  );
}
