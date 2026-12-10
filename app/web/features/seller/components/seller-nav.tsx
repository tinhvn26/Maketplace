"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  { path: "orders", label: "Đơn hàng" },
  { path: "products", label: "Sản phẩm" },
  { path: "inventory", label: "Kho hàng" },
  { path: "settings", label: "Cài đặt shop" },
] as const;

export function SellerNav({ shopId }: { shopId: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Kênh người bán" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="flex gap-2 md:flex-col md:gap-1">
        {sections.map((section) => {
          const href = `/seller/${shopId}/${section.path}`;
          const active = pathname.startsWith(href);
          return (
            <li key={section.path} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-md px-3 py-2.5 text-sm font-medium whitespace-nowrap ${
                  active ? "bg-brand-soft text-brand" : "bg-white text-zinc-700 hover:text-brand md:bg-transparent"
                }`}
              >
                {section.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
