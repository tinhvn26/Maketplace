"use client";

import { useActionState, useEffect, useRef } from "react";
import { Star } from "lucide-react";
import { FormMessage, SubmitButton } from "@/shared/ui/form";
import { buttonClass } from "@/shared/ui/ui";
import type { FormState } from "@/shared/lib/form-state";
import { reviewOrderLine } from "../actions";
import type { OrderLine } from "../orders";

export function ReviewLine({ orderId, line }: { orderId: string; line: OrderLine }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [state, action] = useActionState<FormState, FormData>(reviewOrderLine, {});
  const titleId = `review-title-${line.variantId}`;

  useEffect(() => {
    if (state.success) dialog.current?.close();
  }, [state]);

  return (
    <>
      <button ref={opener} type="button" onClick={() => dialog.current?.showModal()} className={buttonClass("outline")}>
        Đánh giá
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => opener.current?.focus()}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-md bg-white p-0 shadow-lg backdrop:bg-black/40"
      >
        <form action={action} className="space-y-4 p-5">
          <div>
            <h2 id={titleId} className="text-lg font-semibold text-zinc-900">
              Đánh giá sản phẩm
            </h2>
            <p className="text-sm text-zinc-600">
              {line.productName} · {line.variantName}
            </p>
          </div>
          <input type="hidden" name="orderId" value={orderId} />
          <input type="hidden" name="productId" value={line.productId} />
          <input type="hidden" name="variantId" value={line.variantId} />
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-zinc-700">Chất lượng sản phẩm</legend>
            {/* Row is reversed so CSS can light every star up to the checked or hovered one. */}
            <div className="flex w-fit flex-row-reverse gap-1">
              {[5, 4, 3, 2, 1].map((value) => (
                <label key={value} className="peer cursor-pointer text-zinc-300 peer-hover:text-amber-400 hover:text-amber-400 has-checked:text-amber-400 peer-has-checked:text-amber-400">
                  <input type="radio" name="rating" value={value} required className="sr-only" />
                  <Star aria-hidden className="size-8" strokeWidth={1.5} fill="currentColor" />
                  <span className="sr-only">{value} sao</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="space-y-1.5">
            <label htmlFor={`review-comment-${line.variantId}`} className="block text-sm font-medium text-zinc-700">
              Nhận xét (không bắt buộc)
            </label>
            <textarea
              id={`review-comment-${line.variantId}`}
              name="comment"
              rows={4}
              maxLength={1000}
              defaultValue={state.values?.comment}
              className="block w-full rounded-md border border-zinc-300 px-3 py-2 text-base focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
            />
          </div>
          <FormMessage state={state.success ? {} : state} />
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => dialog.current?.close()} className={buttonClass("outline")}>
              Để sau
            </button>
            <SubmitButton className="">Gửi đánh giá</SubmitButton>
          </div>
        </form>
      </dialog>
    </>
  );
}
