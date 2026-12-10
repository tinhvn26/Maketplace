"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { FormMessage } from "@/shared/ui/form";
import { buttonClass } from "@/shared/ui/ui";
import { changeUser, setShopStatus } from "../actions";
import { ROLE_LABEL, USER_ROLES, type AdminShop, type AdminUser } from "../people";

function Pending({ children, tone = "outline", question, name, value }: { children: string; tone?: "primary" | "outline"; question?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      onClick={(event) => {
        if (question && !window.confirm(question)) event.preventDefault();
      }}
      className={buttonClass(tone, "min-h-9")}
    >
      {pending ? "Đang xử lý…" : children}
    </button>
  );
}

/** Role and lock controls for one account. Both end the person's sessions, so locking asks first. */
export function UserControls({ user }: { user: AdminUser }) {
  const [state, action] = useActionState(changeUser, {});
  const locked = user.status !== "ACTIVE";
  return (
    <div className="space-y-3">
      <FormMessage state={state} />
      <div className="flex flex-wrap items-end gap-3">
        <form action={action} className="flex items-end gap-2">
          <input type="hidden" name="userId" value={user.id} />
          <label className="text-sm text-zinc-700">
            Vai trò
            <select
              key={user.role}
              name="role"
              defaultValue={user.role}
              className="mt-1 block min-h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
            >
              {USER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABEL[role]}
                </option>
              ))}
            </select>
          </label>
          <Pending question={`Đổi vai trò của ${user.fullName}? Người này sẽ bị đăng xuất khỏi mọi thiết bị.`}>Đổi vai trò</Pending>
        </form>
        <form action={action}>
          <input type="hidden" name="userId" value={user.id} />
          <input type="hidden" name="status" value={locked ? "ACTIVE" : "LOCKED"} />
          <Pending question={locked ? undefined : `Khoá tài khoản ${user.email}? Người này bị đăng xuất và không đăng nhập được nữa.`}>
            {locked ? "Mở khoá" : "Khoá tài khoản"}
          </Pending>
        </form>
      </div>
    </div>
  );
}

export function ShopStatusForm({ shop }: { shop: AdminShop }) {
  const [state, action] = useActionState(setShopStatus, {});
  const suspended = shop.status === "SUSPENDED";
  return (
    <form action={action} className="space-y-2">
      <FormMessage state={state} />
      <input type="hidden" name="shopId" value={shop.id} />
      <input type="hidden" name="version" value={shop.version} />
      <input type="hidden" name="status" value={suspended ? "ACTIVE" : "SUSPENDED"} />
      <Pending
        tone={suspended ? "primary" : "outline"}
        question={suspended ? undefined : `Tạm khoá shop “${shop.name}”? Sản phẩm của shop rời khỏi sàn và chủ shop không quản lý được cho tới khi mở lại.`}
      >
        {suspended ? "Mở lại shop" : "Tạm khoá shop"}
      </Pending>
    </form>
  );
}
