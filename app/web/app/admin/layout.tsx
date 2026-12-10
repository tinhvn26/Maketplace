import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { requireMe } from "@/shared/session/session";
import { AdminNav } from "@/features/admin/components/admin-nav";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const me = await requireMe("/admin");
  // Only administrators learn that this area exists; the API checks the role again on every call.
  if (me.role !== "ADMIN") notFound();

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-6 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-6">
      <aside className="space-y-4">
        <div className="flex items-center gap-3 md:border-b md:border-zinc-200 md:pb-4">
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
            <ShieldCheck className="size-5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <p className="font-semibold">Quản trị</p>
            <p className="truncate text-xs text-zinc-500">{me.email}</p>
          </div>
        </div>
        <AdminNav />
      </aside>
      <div className="min-w-0 space-y-4">{children}</div>
    </div>
  );
}
