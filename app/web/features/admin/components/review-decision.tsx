"use client";

import { useActionState, useId } from "react";
import { useFormStatus } from "react-dom";
import { FormMessage } from "@/shared/ui/form";
import { buttonClass } from "@/shared/ui/ui";
import { decideReview } from "../actions";

function Buttons() {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap gap-2">
      <button type="submit" name="decision" value="approve" disabled={pending} className={buttonClass("primary")}>
        Duyệt
      </button>
      <button type="submit" name="decision" value="reject" disabled={pending} className={buttonClass("outline")}>
        Từ chối
      </button>
    </div>
  );
}

export function ReviewDecision({ reviewId, version }: { reviewId: string; version: number }) {
  const [state, action] = useActionState(decideReview, {});
  const id = useId();
  return (
    <form action={action} className="space-y-3">
      <FormMessage state={state} />
      <input type="hidden" name="reviewId" value={reviewId} />
      <input type="hidden" name="version" value={version} />
      <div className="space-y-1.5">
        <label htmlFor={`${id}-note`} className="block text-sm font-medium text-zinc-700">
          Ghi chú cho người bán <span className="font-normal text-zinc-500">(bắt buộc khi từ chối)</span>
        </label>
        <textarea
          id={`${id}-note`}
          name="note"
          rows={2}
          maxLength={1000}
          defaultValue={state.values?.note}
          className="block w-full rounded-md border border-zinc-300 px-3 py-2 text-base focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
        />
      </div>
      <Buttons />
    </form>
  );
}
