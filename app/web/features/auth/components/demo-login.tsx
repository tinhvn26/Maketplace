"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { ShieldCheck, Store, User, type LucideIcon } from "lucide-react";
import { FormMessage } from "@/shared/ui/form";
import { demoLogin } from "../demo-actions";
import type { DemoRole } from "../demo";
import type { FormState } from "@/shared/lib/form-state";

const roles: { role: DemoRole; label: string; hint: string; Icon: LucideIcon }[] = [
  { role: "buyer", label: "Người mua", hint: "Mua hàng, xem và huỷ đơn", Icon: User },
  { role: "seller", label: "Người bán", hint: "Chủ shop Nếp Studio", Icon: Store },
  { role: "admin", label: "Quản trị", hint: "Toàn quyền trên sàn", Icon: ShieldCheck },
];

function RoleButton({ role, label, hint, Icon }: (typeof roles)[number]) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name="role"
      value={role}
      disabled={pending}
      className="flex min-h-11 w-full items-center gap-3 rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-left transition-colors duration-150 hover:border-brand hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none"
    >
      <Icon aria-hidden className="size-5 shrink-0 text-brand" strokeWidth={1.75} />
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-zinc-900">{label}</span>
        <span className="block text-xs text-zinc-600">{hint}</span>
      </span>
    </button>
  );
}

export function DemoLogin({ next }: { next: string }) {
  const [state, action] = useActionState<FormState, FormData>((_state, form) => demoLogin(String(form.get("role")), next), {});
  return (
    <section aria-labelledby="demo-heading" className="space-y-3 rounded-md border border-dashed border-brand/40 bg-brand-soft/40 p-4">
      <div>
        <h2 id="demo-heading" className="text-sm font-semibold text-zinc-900">
          Dùng thử nhanh
        </h2>
        <p className="text-xs text-zinc-600">Đăng nhập bằng tài khoản demo có sẵn dữ liệu, không cần đăng ký.</p>
      </div>
      <FormMessage state={state} />
      <form action={action} className="grid gap-2">
        {roles.map((item) => (
          <RoleButton key={item.role} {...item} />
        ))}
      </form>
    </section>
  );
}
