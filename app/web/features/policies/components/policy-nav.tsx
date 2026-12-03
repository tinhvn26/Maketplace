"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const infoPages = [
  { href: "/dieu-khoan", label: "Điều khoản sử dụng" },
  { href: "/chinh-sach-bao-mat", label: "Chính sách bảo mật" },
  { href: "/thanh-toan-va-giao-hang", label: "Thanh toán và giao hàng" },
] as const;

export function InfoNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Chính sách" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="flex gap-2 md:flex-col md:gap-1">
        {infoPages.map((page) => {
          const active = pathname === page.href;
          return (
            <li key={page.href} className="shrink-0">
              <Link
                href={page.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-md px-3 py-2.5 text-sm font-medium whitespace-nowrap ${
                  active ? "bg-brand-soft text-brand" : "bg-white text-zinc-700 hover:text-brand md:bg-transparent"
                }`}
              >
                {page.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
