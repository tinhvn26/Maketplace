import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Store } from "lucide-react";
import { requireMe } from "@/shared/session/session";
import { Alert } from "@/shared/ui/ui";
import { getMyShops } from "@/features/seller/api";
import { SellerNav } from "@/features/seller/components/seller-nav";

// params are URL data: reading them outside Suspense would tie the shared App Shell to one shop.
export default function SellerShopLayout(props: LayoutProps<"/seller/[shopId]">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="mx-auto h-96 max-w-6xl px-4 py-6" />}>
      <SellerFrame {...props} />
    </Suspense>
  );
}

async function SellerFrame({ children, params }: LayoutProps<"/seller/[shopId]">) {
  const { shopId } = await params;
  await requireMe(`/seller/${shopId}`);
  const shops = await getMyShops();
  const shop = shops.find((item) => item.id === shopId);
  if (!shop) notFound();

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-6 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-6">
      <aside className="space-y-4">
        <div className="flex items-center gap-3 md:border-b md:border-zinc-200 md:pb-4">
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
            <Store className="size-5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold">{shop.name}</p>
            <p className="text-xs text-zinc-500">
              Kênh người bán
              {shops.length > 1 && (
                <>
                  {" · "}
                  <Link href="/seller" className="text-brand hover:underline">
                    Đổi shop
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
        <SellerNav shopId={shop.id} />
      </aside>
      <div className="min-w-0 space-y-4">
        {shop.status === "SUSPENDED" && (
          <Alert tone="error">Shop đang bị tạm khoá: sản phẩm không hiển thị và mọi thao tác quản lý đều bị chặn. Liên hệ Marketplate để được mở lại.</Alert>
        )}
        {children}
      </div>
    </div>
  );
}
