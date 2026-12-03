"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { Banknote, ImageOff, Store } from "lucide-react";
import { Alert, Button, Field, Input } from "@/shared/ui/ui";
import { quoteLines } from "@/features/cart/actions";
import { checkAvailability } from "@/features/catalog/actions";
import { placeOrder, type AddressField } from "../actions";
import { groupByShop, requoteCart, type CartLine, type RequoteResult } from "@/features/cart/cart";
import { useCart, useHydrated } from "@/features/cart/store";
import { formatVnd } from "@/shared/lib/money";
import { checkoutKey, startsNewCheckout, type CheckoutKey } from "../checkout";

const KEY_STORAGE = "marketplate.checkout";

function readKey(): CheckoutKey | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY_STORAGE) ?? "null");
  } catch {
    return null;
  }
}

function saveKey(value: CheckoutKey | null) {
  try {
    if (value) sessionStorage.setItem(KEY_STORAGE, JSON.stringify(value));
    else sessionStorage.removeItem(KEY_STORAGE);
  } catch {
    // sessionStorage unavailable: the key lives for this submit only
  }
}

type Quote = { ids: string; unavailable: string[]; changed: RequoteResult["changed"] } | { ids: string; failed: true };

export function CheckoutForm({ defaults }: { defaults: { recipientName: string; phoneNumber: string } }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const cart = useCart();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState<{ message: string; field?: AddressField; soldOut?: string[]; fixInCart?: boolean } | null>(null);
  const [pending, startTransition] = useTransition();
  // Set once an order is placed, so emptying the cart does not bounce the buyer to /cart.
  const placed = useRef(false);
  const ids = cart.lines.map((line) => line.variantId).join(",");

  useEffect(() => {
    if (!hydrated) return;
    if (cart.lines.length === 0) {
      if (!placed.current) router.replace("/cart");
      return;
    }
    let cancelled = false;
    requoteCart(cart.lines, quoteLines).then(
      (result) => {
        if (cancelled) return;
        if (result.changed.length) cart.replace(result.cart);
        setQuote({ ids, unavailable: result.unavailable, changed: result.changed });
      },
      () => !cancelled && setQuote({ ids, failed: true }),
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-quote only when the variants change
  }, [hydrated, ids]);

  const current = quote && quote.ids === ids ? quote : null;
  const unavailable = current && "unavailable" in current ? current.unavailable : [];
  const orderable = cart.lines.filter((line) => !unavailable.includes(line.variantId));
  const groups = groupByShop(orderable);
  const total = orderable.reduce((sum, line) => sum + line.unitPriceAmount * line.quantity, 0);
  const ready = current !== null && !("failed" in current) && orderable.length > 0;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || pending) return;
    const form = new FormData(event.currentTarget);
    const key = checkoutKey(orderable, readKey(), () => crypto.randomUUID());
    saveKey(key);
    setError(null);
    startTransition(async () => {
      const result = await placeOrder({
        idempotencyKey: key.key,
        lines: orderable.map((line) => ({ variantId: line.variantId, quantity: line.quantity, expectedUnitPriceAmount: line.unitPriceAmount })),
        shippingAddress: {
          recipientName: String(form.get("recipientName") ?? ""),
          phoneNumber: String(form.get("phoneNumber") ?? ""),
          addressLine: String(form.get("addressLine") ?? ""),
        },
        note: String(form.get("note") ?? ""),
      });
      if (result.ok) {
        placed.current = true;
        saveKey(null);
        cart.remove(orderable.map((line) => line.variantId));
        router.push(`/checkout/success?checkout=${result.checkoutId}`);
        return;
      }
      if (result.status === 401) {
        router.push("/login?next=/checkout");
        return;
      }
      if (result.field) {
        setError({ message: result.error, field: result.field });
        return;
      }
      // Start a fresh checkout only when the API certainly created nothing; after a lost response the
      // same key must be retried so the API replays the order instead of creating a second one.
      if (startsNewCheckout(result)) saveKey(null);
      if (result.code === "ORDER_OUT_OF_STOCK") {
        // Availability only says in stock or not, so a line can still be short of the quantity asked.
        const stock = await checkAvailability(orderable.map((line) => line.variantId));
        const soldOut = orderable.filter((line) => stock[line.variantId] === false).map((line) => `${line.productName} (${line.variantName})`);
        setError({
          message: soldOut.length ? "Các sản phẩm sau đã hết hàng:" : "Số lượng bạn đặt vượt quá số hàng còn lại. Hãy giảm số lượng rồi đặt lại.",
          soldOut,
          fixInCart: true,
        });
        return;
      }
      setError({ message: result.error, fixInCart: result.code === "ORDER_ITEM_UNAVAILABLE" });
      setQuote(null);
      const requoted = await requoteCart(cart.lines, quoteLines).catch(() => null);
      if (requoted) {
        if (requoted.changed.length) cart.replace(requoted.cart);
        setQuote({ ids: requoted.cart.map((line) => line.variantId).join(","), unavailable: requoted.unavailable, changed: requoted.changed });
      }
    });
  }

  if (!hydrated || cart.lines.length === 0) return <p className="text-sm text-zinc-500">Đang tải giỏ hàng…</p>;

  const fieldError = (field: AddressField) =>
    error?.field === field ? (
      <p id={`${field}-error`} className="text-sm text-red-700">
        {error.message}
      </p>
    ) : null;
  const describedBy = (field: AddressField) => (error?.field === field ? `${field}-error` : undefined);

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
      <div className="space-y-4">
        {error && !error.field && (
          <Alert tone="error">
            <p>{error.message}</p>
            {error.soldOut && error.soldOut.length > 0 && (
              <ul className="mt-1 list-disc pl-5">
                {error.soldOut.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            )}
            {error.fixInCart && (
              <Link href="/cart" className="mt-1 inline-block font-medium underline">
                Sửa giỏ hàng
              </Link>
            )}
          </Alert>
        )}
        {current && "failed" in current && <Alert tone="error">Không kiểm tra được giá mới nhất. Tải lại trang để thử lại.</Alert>}
        {current && "changed" in current && current.changed.length > 0 && (
          <Alert tone="info">
            <ul className="space-y-1">
              {current.changed.map((change) => {
                const line = cart.lines.find((item) => item.variantId === change.variantId);
                return (
                  <li key={change.variantId}>
                    Giá {line ? `${line.productName} (${line.variantName})` : "một sản phẩm"} đã thay đổi từ {formatVnd(change.from)} thành {formatVnd(change.to)}.
                  </li>
                );
              })}
            </ul>
          </Alert>
        )}
        {unavailable.length > 0 && (
          <Alert tone="info">
            {cart.lines
              .filter((line) => unavailable.includes(line.variantId))
              .map((line) => `${line.productName} (${line.variantName})`)
              .join(", ")}{" "}
            đã ngừng bán nên không được đặt.
          </Alert>
        )}

        <section aria-labelledby="address-heading" className="rounded border border-zinc-200 bg-white p-4 sm:p-5">
          <h2 id="address-heading" className="mb-4 font-semibold text-zinc-900">
            Địa chỉ nhận hàng
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Người nhận" htmlFor="recipientName">
              <Input id="recipientName" name="recipientName" autoComplete="name" defaultValue={defaults.recipientName} maxLength={100} required aria-invalid={error?.field === "recipientName"} aria-describedby={describedBy("recipientName")} />
              {fieldError("recipientName")}
            </Field>
            <Field label="Số điện thoại" htmlFor="phoneNumber">
              <Input id="phoneNumber" name="phoneNumber" type="tel" autoComplete="tel" defaultValue={defaults.phoneNumber} maxLength={20} required aria-invalid={error?.field === "phoneNumber"} aria-describedby={describedBy("phoneNumber")} />
              {fieldError("phoneNumber")}
            </Field>
            <div className="sm:col-span-2">
              <Field label="Địa chỉ" htmlFor="addressLine" hint="Số nhà, đường, phường/xã, tỉnh/thành phố">
                <Input id="addressLine" name="addressLine" autoComplete="street-address" maxLength={300} required aria-invalid={error?.field === "addressLine"} aria-describedby={describedBy("addressLine")} />
                {fieldError("addressLine")}
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Ghi chú cho người bán (không bắt buộc)" htmlFor="note">
                <textarea
                  id="note"
                  name="note"
                  rows={2}
                  maxLength={500}
                  aria-invalid={error?.field === "note"}
                  aria-describedby={describedBy("note")}
                  className="block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
                />
                {fieldError("note")}
              </Field>
            </div>
          </div>
        </section>

        <section aria-labelledby="payment-heading" className="rounded border border-zinc-200 bg-white p-4 sm:p-5">
          <h2 id="payment-heading" className="mb-3 font-semibold text-zinc-900">
            Phương thức thanh toán
          </h2>
          <p className="flex items-center gap-3 rounded border border-brand bg-brand-soft px-3 py-3 text-sm text-zinc-900">
            <Banknote aria-hidden className="size-5 text-brand" strokeWidth={1.75} />
            Thanh toán khi nhận hàng (COD)
          </p>
        </section>
      </div>

      <aside aria-labelledby="summary-heading" className="rounded border border-zinc-200 bg-white lg:sticky lg:top-4">
        <h2 id="summary-heading" className="border-b border-zinc-200 px-4 py-3 font-semibold text-zinc-900">
          Đơn hàng
        </h2>
        {groups.length > 1 && <p className="border-b border-zinc-100 bg-zinc-50 px-4 py-2 text-sm text-zinc-600">Đơn hàng sẽ được tách thành {groups.length} đơn theo shop.</p>}
        <div className="divide-y divide-zinc-100">
          {groups.map((group) => (
            <div key={group.shopId ?? "platform"} className="px-4 py-3">
              <p className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-900">
                <Store aria-hidden className="size-4 text-zinc-500" strokeWidth={1.75} />
                {group.shopId ? (group.shopName ?? "Shop") : "Marketplate"}
              </p>
              <ul className="space-y-2">
                {group.lines.map((line) => (
                  <SummaryLine key={line.variantId} line={line} />
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="space-y-3 border-t border-zinc-200 px-4 py-4">
          <p className="flex justify-between text-sm text-zinc-600">
            <span>Phí vận chuyển</span>
            <span>Miễn phí</span>
          </p>
          <p className="flex items-baseline justify-between">
            <span className="text-sm text-zinc-700">Tổng thanh toán</span>
            <span className="text-xl font-semibold text-brand tabular-nums">{current ? formatVnd(total) : "…"}</span>
          </p>
          <Button type="submit" disabled={!ready || pending} aria-busy={pending} className="w-full">
            {pending ? "Đang đặt hàng…" : current ? "Đặt hàng" : "Đang kiểm tra giá…"}
          </Button>
        </div>
      </aside>
    </form>
  );
}

function SummaryLine({ line }: { line: CartLine }) {
  return (
    <li className="flex items-center gap-3">
      <span className="relative size-12 shrink-0 overflow-hidden rounded border border-zinc-200 bg-zinc-50">
        {line.imageUrl ? (
          <Image src={line.imageUrl} alt="" fill sizes="48px" className="object-cover" />
        ) : (
          <ImageOff aria-hidden className="absolute inset-0 m-auto size-4 text-zinc-300" strokeWidth={1.75} />
        )}
      </span>
      <span className="min-w-0 flex-1 text-sm">
        <span className="line-clamp-1 text-zinc-900">{line.productName}</span>
        <span className="text-zinc-500">
          {line.variantName} · ×<span className="tabular-nums">{line.quantity}</span>
        </span>
      </span>
      <span className="text-sm text-zinc-900 tabular-nums">{formatVnd(line.unitPriceAmount * line.quantity)}</span>
    </li>
  );
}
