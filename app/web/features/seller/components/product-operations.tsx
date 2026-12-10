"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { FormMessage } from "@/shared/ui/form";
import { buttonClass } from "@/shared/ui/ui";
import { changeProductState } from "../product-actions";
import type { ProductOperation } from "../products";
import { TargetFields, type ProductTarget } from "./target-fields";

const labels: Record<ProductOperation, string> = {
  submit: "Gửi duyệt",
  withdraw: "Rút yêu cầu duyệt",
  unpublish: "Ngừng bán",
  archive: "Lưu trữ",
  restore: "Khôi phục",
};

// Both need a new review to sell again, and both void an edit that is not approved yet, so ask first.
const confirmations: Partial<Record<ProductOperation, string>> = {
  unpublish: "Ngừng bán sản phẩm này? Muốn bán lại bạn phải gửi duyệt lần nữa. Bản sửa chưa được duyệt sẽ bị huỷ.",
  archive: "Lưu trữ sản phẩm này? Sản phẩm rời khỏi sàn và không sửa được cho tới khi khôi phục. Bản sửa chưa được duyệt sẽ bị huỷ.",
};

function Buttons({ operations }: { operations: ProductOperation[] }) {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap gap-2">
      {operations.map((operation, index) => (
        <button
          key={operation}
          type="submit"
          name="op"
          value={operation}
          disabled={pending}
          onClick={(event) => {
            const question = confirmations[operation];
            if (question && !window.confirm(question)) event.preventDefault();
          }}
          className={buttonClass(index === 0 && (operation === "submit" || operation === "restore") ? "primary" : "outline")}
        >
          {labels[operation]}
        </button>
      ))}
    </div>
  );
}

export function ProductOperations({ target, operations }: { target: ProductTarget; operations: ProductOperation[] }) {
  const [state, action] = useActionState(changeProductState, {});
  return (
    <form action={action} className="space-y-3">
      <TargetFields target={target} />
      <FormMessage state={state} />
      <Buttons operations={operations} />
    </form>
  );
}
