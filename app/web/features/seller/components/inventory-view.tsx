import Link from "next/link";
import { Pagination } from "@/shared/ui/pagination";
import { Alert, Card } from "@/shared/ui/ui";
import { listShopProducts, listStocks, listWarehouses } from "../api";
import { variantDirectory } from "../inventory";
import { sellerErrorMessage } from "../seller";
import { AdjustForm, ReceiveForm, WarehouseForm, WarehouseList } from "./inventory-forms";

const PAGE_SIZE = 50;

export async function InventoryView({ shopId, searchParams }: { shopId: string; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const page = Math.min(500, Math.max(1, Number.parseInt(typeof params.page === "string" ? params.page : "1", 10) || 1));
  // shortcut: names come from the 100 newest products (the API's page limit); page through them once shops grow past that.
  const [warehouses, stocks, products] = await Promise.all([
    listWarehouses(shopId),
    listStocks(shopId, page, PAGE_SIZE),
    listShopProducts(shopId, { page: 1, limit: 100 }),
  ]);
  const failed = [warehouses, stocks, products].find((result) => !result.ok);
  if (failed && !failed.ok) return <Alert tone="error">{sellerErrorMessage(failed)}</Alert>;
  if (!warehouses.ok || !stocks.ok || !products.ok) return null;

  const { groups, byId } = variantDirectory(products.data.items);
  const active = warehouses.data.filter((warehouse) => warehouse.isActive);
  const warehouseName = new Map(warehouses.data.map((warehouse) => [warehouse.id, `${warehouse.name} (${warehouse.code})`]));

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-zinc-900">Kho hàng</h1>

      <Card title="Kho" description="Đơn mới giữ hàng ở kho đang dùng có ưu tiên nhỏ nhất trước. Kho tắt không nhận đơn mới.">
        <div className="space-y-5">
          {warehouses.data.length > 0 && <WarehouseList shopId={shopId} warehouses={warehouses.data} />}
          <WarehouseForm shopId={shopId} />
        </div>
      </Card>

      <Card title="Nhập hàng">
        {active.length === 0 ? (
          <p className="text-sm text-zinc-600">Thêm hoặc bật một kho trước khi nhập hàng.</p>
        ) : groups.length === 0 ? (
          <p className="text-sm text-zinc-600">
            Chưa có phân loại nào để nhập.{" "}
            <Link href={`/seller/${shopId}/products/new`} className="text-brand hover:underline">
              Thêm sản phẩm
            </Link>{" "}
            rồi thêm phân loại cho nó.
          </p>
        ) : (
          <ReceiveForm shopId={shopId} warehouses={active} variants={groups} />
        )}
      </Card>

      <Card title="Tồn kho" description="Đang giữ là hàng đã được đặt nhưng chưa xuất kho. Có thể bán = tồn − đang giữ.">
        {stocks.data.items.length === 0 ? (
          <p className="text-sm text-zinc-600">Chưa có tồn kho. Sản phẩm hiện “Hết hàng” trên sàn cho tới khi bạn nhập kho.</p>
        ) : (
          <div className="space-y-4">
            <ul className="divide-y divide-zinc-100 rounded border border-zinc-200">
              {stocks.data.items.map((stock) => {
                const entry = byId.get(stock.variantId);
                return (
                  <li key={stock.id} className="px-3 py-3 text-sm">
                    <details className="group">
                      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 [&::-webkit-details-marker]:hidden">
                        <span className="min-w-0 flex-1 basis-56">
                          <span className="block font-medium text-zinc-900">{entry ? `${entry.productName} · ${entry.variantName}` : "Phân loại không còn trong danh sách"}</span>
                          <span className="block text-xs text-zinc-500">
                            {entry?.sku ?? stock.variantId.slice(0, 8)} · {warehouseName.get(stock.warehouseId) ?? "Kho"}
                          </span>
                        </span>
                        <span className="text-zinc-700 tabular-nums">
                          Tồn <strong className="text-zinc-900">{stock.onHand}</strong> · Đang giữ {stock.reserved} · Có thể bán{" "}
                          <strong className={stock.available > 0 ? "text-green-700" : "text-red-700"}>{stock.available}</strong>
                        </span>
                        <span className="text-brand group-open:hidden">Điều chỉnh</span>
                      </summary>
                      <div className="mt-3 border-t border-zinc-100 pt-3">
                        <AdjustForm shopId={shopId} warehouseId={stock.warehouseId} variantId={stock.variantId} version={stock.version} />
                      </div>
                    </details>
                  </li>
                );
              })}
            </ul>
            <Pagination page={page} pages={stocks.data.pages} href={(n) => `/seller/${shopId}/inventory${n > 1 ? `?page=${n}` : ""}`} />
          </div>
        )}
      </Card>
    </div>
  );
}

export function InventorySkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-7 w-32 rounded bg-zinc-200/60" />
      {[0, 1, 2].map((index) => (
        <div key={index} className="h-40 rounded-lg bg-white shadow-sm" />
      ))}
    </div>
  );
}
