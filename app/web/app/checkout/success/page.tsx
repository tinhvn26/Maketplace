import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutSuccess } from "@/features/checkout/components/checkout-success";

export const metadata: Metadata = { title: "Đặt hàng thành công" };

export default function CheckoutSuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      <Suspense fallback={<p className="text-sm text-zinc-500">Đang tải…</p>}>
        <CheckoutSuccess searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
