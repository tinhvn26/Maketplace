"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  { href: "/admin/reviews", label: "Duyệt sản phẩm" },
  { href: "/admin/orders", label: "Đơn hàng" },
  { href: "/admin/categories", label: "Danh mục" },
  { href: "/admin/brands", label: "Thương hiệu" },
  { href: "/admin/shops", label: "Shop" },
  { href: "/admin/users", label: "Người dùng" },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Quản trị" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="flex gap-2 md:flex-col md:gap-1">
        {sections.map((section) => {
          const active = pathname.startsWith(section.href);
          return (
            <li key={section.href} className="shrink-0">
              <Link
                href={section.href}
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
