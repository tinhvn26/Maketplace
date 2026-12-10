import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, Store } from "lucide-react";
import { requireMe } from "@/shared/session/session";
import { Card } from "@/shared/ui/ui";
import { getMyShops } from "../api";
import { ShopForm } from "./shop-form";

/** Entry of the seller channel: straight into the only shop, a choice between several, or opening the first. */
export async function ShopPicker() {
  await requireMe("/seller");
  const shops = await getMyShops();
  if (shops.length === 1) redirect(`/seller/${shops[0].id}`);

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-zinc-900">Kênh người bán</h1>
        <p className="mt-1 text-sm text-zinc-600">
          {shops.length ? "Chọn shop bạn muốn quản lý." : "Mở shop để đăng sản phẩm. Sản phẩm được Marketplate duyệt trước khi lên sàn."}
        </p>
      </div>
      {shops.length > 0 && (
        <ul className="divide-y divide-zinc-100 rounded border border-zinc-200 bg-white">
          {shops.map((shop) => (
            <li key={shop.id}>
              <Link href={`/seller/${shop.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50">
                <Store aria-hidden className="size-5 text-brand" strokeWidth={1.75} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-zinc-900">{shop.name}</span>
                  {shop.status === "SUSPENDED" && <span className="text-xs text-red-700">Đang bị tạm khoá</span>}
                </span>
                <ChevronRight aria-hidden className="size-4 text-zinc-400" strokeWidth={1.75} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Card title={shops.length ? "Mở thêm shop" : "Mở shop"}>
        <ShopForm />
      </Card>
    </div>
  );
}
