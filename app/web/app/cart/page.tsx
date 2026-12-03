import type { Metadata } from "next";
import { CartView } from "@/features/cart/components/cart-view";

export const metadata: Metadata = { title: "Giỏ hàng" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:py-6">
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">Giỏ hàng</h1>
      <CartView />
    </div>
  );
}
