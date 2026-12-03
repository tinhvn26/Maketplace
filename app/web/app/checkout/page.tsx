import type { Metadata } from "next";
import { Suspense } from "react";
import { requireMe } from "@/shared/session/session";
import { CheckoutForm } from "@/features/checkout/components/checkout-form";

export const metadata: Metadata = { title: "Thanh toán" };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:py-6">
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">Thanh toán</h1>
      <Suspense fallback={<p className="text-sm text-zinc-500">Đang tải…</p>}>
        <Checkout />
      </Suspense>
    </div>
  );
}

async function Checkout() {
  const me = await requireMe("/checkout");
  return <CheckoutForm defaults={{ recipientName: me.fullName, phoneNumber: me.phoneNumber ?? "" }} />;
}
