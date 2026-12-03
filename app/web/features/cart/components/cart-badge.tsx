"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "../store";

export function CartBadge() {
  const { lines } = useCart();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <Link
      href="/cart"
      aria-label={count ? `Giỏ hàng, ${count} sản phẩm` : "Giỏ hàng"}
      className="relative flex size-11 items-center justify-center rounded-full hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
    >
      <ShoppingCart aria-hidden className="size-6" strokeWidth={1.75} />
      {/* Fixed-size slot so the header does not shift when the count appears. */}
      <span
        aria-hidden
        className={`absolute top-0.5 right-0 min-w-5 rounded-full bg-white px-1 text-center text-xs leading-5 font-semibold text-brand tabular-nums ${count ? "" : "invisible"}`}
      >
        {count > 99 ? "99+" : count}
      </span>
    </Link>
  );
}
