"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ImageOff, ShoppingCart, Store } from "lucide-react";
import { QuantityStepper } from "@/shared/ui/quantity-stepper";
import { Alert, buttonClass } from "@/shared/ui/ui";
import { quoteLines } from "../actions";
import { groupByShop, requoteCart, type CartLine, type RequoteResult } from "../cart";
import { useCart, useHydrated } from "../store";
import { formatVnd } from "@/shared/lib/money";

type Quote = { status: "loading" } | { status: "error" } | ({ status: "done" } & Omit<RequoteResult, "cart">);
type QuoteFor = { ids: string; quote: Quote };

export function CartView() {
  const hydrated = useHydrated();
  const cart = useCart();
  const ids = cart.lines.map((line) => line.variantId).join(",");
  const [result, setResult] = useState<QuoteFor | null>(null);
  // A result for another set of variants is stale: show "loading" until the new one arrives.
  const quote: Quote = result && result.ids === ids ? result.quote : { status: "loading" };

  // Re-price whenever the set of variants changes; quantity changes do not affect unit prices.
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    requoteCart(cart.lines, quoteLines).then(
      (requoted) => {
        if (cancelled) return;
        if (requoted.changed.length) cart.replace(requoted.cart);
        setResult({ ids, quote: { status: "done", changed: requoted.changed, unavailable: requoted.unavailable } });
      },
      () => !cancelled && setResult({ ids, quote: { status: "error" } }),
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on the variant ids on purpose
  }, [hydrated, ids]);

  if (!hydrated) return <CartSkeleton />;
  if (cart.lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded border border-zinc-200 bg-white px-4 py-16 text-center">
        <ShoppingCart aria-hidden className="size-12 text-zinc-300" strokeWidth={1.75} />
        <p className="font-medium text-zinc-800">Giỏ hàng trống</p>
        <Link href="/" className={buttonClass("primary", "mt-2")}>
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  const unavailable = quote.status === "done" ? quote.unavailable : [];
  const orderable = cart.lines.filter((line) => !unavailable.includes(line.variantId));
  const total = orderable.reduce((sum, line) => sum + line.unitPriceAmount * line.quantity, 0);
  const count = orderable.reduce((sum, line) => sum + line.quantity, 0);
  const nameOf = (variantId: string) => {
    const line = cart.lines.find((item) => item.variantId === variantId);
    return line ? `${line.productName} (${line.variantName})` : "Sản phẩm";
  };

  return (
    <div className="space-y-3">
      {quote.status === "error" && <Alert tone="error">Không kiểm tra được giá mới nhất. Tải lại trang để thử lại.</Alert>}
      {quote.status === "done" && (quote.changed.length > 0 || unavailable.length > 0) && (
        <Alert tone="info">
          <ul className="space-y-1">
            {quote.changed.map((change) => (
              <li key={change.variantId}>
                Giá {nameOf(change.variantId)} đã thay đổi từ {formatVnd(change.from)} thành {formatVnd(change.to)}.
              </li>
            ))}
            {unavailable.map((variantId) => (
              <li key={variantId}>{nameOf(variantId)} đã ngừng bán và không được tính vào đơn.</li>
            ))}
          </ul>
        </Alert>
      )}

      {groupByShop(cart.lines).map((group) => (
        <section key={group.shopId ?? "platform"} aria-label={group.shopName ?? "Marketplate"} className="rounded border border-zinc-200 bg-white">
          <h2 className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3 text-sm font-semibold text-zinc-900">
            <Store aria-hidden className="size-4 text-zinc-500" strokeWidth={1.75} />
            {group.shopId ? (
              <Link href={`/shops/${group.shopId}`} className="hover:text-brand">
                {group.shopName ?? "Shop"}
              </Link>
            ) : (
              "Marketplate"
            )}
          </h2>
          <ul className="divide-y divide-zinc-100">
            {group.lines.map((line) => (
              <CartRow
                key={line.variantId}
                line={line}
                unavailable={unavailable.includes(line.variantId)}
                onQuantity={(quantity) => cart.setQuantity(line.variantId, quantity)}
                onRemove={() => cart.remove([line.variantId])}
              />
            ))}
          </ul>
        </section>
      ))}

      <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-x-6 gap-y-3 rounded border border-zinc-200 bg-white px-4 py-3">
        <p className="text-sm text-zinc-700">
          Tổng (<span className="tabular-nums">{count}</span> sản phẩm):{" "}
          <span className="text-xl font-semibold text-brand tabular-nums">{quote.status === "loading" ? "…" : formatVnd(total)}</span>
        </p>
        {quote.status === "done" && orderable.length > 0 ? (
          <Link href="/checkout" className={buttonClass("primary", "min-w-40")}>
            Thanh toán
          </Link>
        ) : (
          <button type="button" disabled className={buttonClass("primary", "min-w-40")}>
            {quote.status === "loading" ? "Đang kiểm tra giá…" : "Thanh toán"}
          </button>
        )}
      </div>
    </div>
  );
}

function CartRow({ line, unavailable, onQuantity, onRemove }: { line: CartLine; unavailable: boolean; onQuantity: (quantity: number) => void; onRemove: () => void }) {
  return (
    // Phone: image beside the name, controls on a second row. sm and up: one row, the controls joining the grid.
    <li
      className={`grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 py-3 sm:grid-cols-[4rem_minmax(0,1fr)_7rem_auto_8rem_auto] sm:gap-x-4 ${unavailable ? "bg-zinc-50" : ""}`}
    >
      <Link href={`/products/${line.productSlug}`} className="relative size-16 shrink-0 self-start overflow-hidden rounded border border-zinc-200 bg-zinc-50 sm:self-center">
        {line.imageUrl ? (
          <Image src={line.imageUrl} alt="" fill sizes="64px" className={`object-cover ${unavailable ? "opacity-50" : ""}`} />
        ) : (
          <ImageOff aria-hidden className="absolute inset-0 m-auto size-5 text-zinc-300" strokeWidth={1.75} />
        )}
      </Link>
      <div className="min-w-0 flex-1 basis-40">
        <Link href={`/products/${line.productSlug}`} className={`line-clamp-2 text-sm hover:text-brand ${unavailable ? "text-zinc-500" : "text-zinc-900"}`}>
          {line.productName}
        </Link>
        <p className="text-sm text-zinc-500">
          {line.variantName}
          <span className="tabular-nums sm:hidden"> · {formatVnd(line.unitPriceAmount)}</span>
        </p>
        {unavailable && <p className="text-sm font-medium text-red-700">Ngừng bán</p>}
      </div>
      <div className="col-span-2 flex items-center justify-between gap-3 sm:contents">
        <p className="hidden text-right text-sm text-zinc-700 tabular-nums sm:block">{formatVnd(line.unitPriceAmount)}</p>
        <QuantityStepper value={line.quantity} onChange={onQuantity} label={`Số lượng ${line.productName}`} disabled={unavailable} />
        <p className="ml-auto text-right text-sm font-semibold text-brand tabular-nums sm:ml-0">{unavailable ? "—" : formatVnd(line.unitPriceAmount * line.quantity)}</p>
        <button type="button" onClick={onRemove} className="min-h-9 rounded px-2 text-sm text-zinc-600 hover:bg-zinc-100 hover:text-red-700">
          Xoá
        </button>
      </div>
    </li>
  );
}

function CartSkeleton() {
  return (
    <div aria-busy="true" className="space-y-3">
      {[0, 1].map((index) => (
        <div key={index} className="rounded border border-zinc-200 bg-white p-4">
          <div className="mb-4 h-4 w-32 rounded bg-zinc-100" />
          <div className="flex items-center gap-4">
            <div className="size-16 rounded bg-zinc-100" />
            <div className="h-4 flex-1 rounded bg-zinc-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
