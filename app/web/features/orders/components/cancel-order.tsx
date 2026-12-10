"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormMessage, SubmitButton } from "@/shared/ui/form";
import { buttonClass } from "@/shared/ui/ui";
import { cancelOrder } from "../actions";
import type { FormState } from "@/shared/lib/form-state";

/** The buyer's cancel by default; sellers pass their own action, extra hidden fields and a required reason. */
export function CancelOrder({
  orderId,
  version,
  action: cancel = cancelOrder,
  fields = {},
  reasonRequired = false,
}: {
  orderId: string;
  version: number;
  action?: (state: FormState, form: FormData) => Promise<FormState>;
  fields?: Record<string, string>;
  reasonRequired?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [state, action] = useActionState<FormState, FormData>(cancel, {});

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
          {Object.entries(fields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <div className="space-y-1.5">
            <label htmlFor="cancel-reason" className="block text-sm font-medium text-zinc-700">
              {reasonRequired ? "Lý do (người mua sẽ thấy)" : "Lý do (không bắt buộc)"}
            </label>
            <textarea
              id="cancel-reason"
              name="reason"
              rows={3}
              maxLength={200}
              required={reasonRequired}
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
