import Link from "next/link";
import { cacheLife } from "next/cache";

const columns: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Mua sắm",
    links: [
      { href: "/", label: "Trang chủ" },
      { href: "/search", label: "Tất cả sản phẩm" },
      { href: "/cart", label: "Giỏ hàng" },
      { href: "/account/orders", label: "Đơn mua" },
    ],
  },
  {
    title: "Tài khoản",
    links: [
      { href: "/login", label: "Đăng nhập" },
      { href: "/register", label: "Đăng ký" },
      { href: "/forgot-password", label: "Quên mật khẩu" },
      { href: "/account", label: "Tài khoản của tôi" },
      { href: "/seller", label: "Kênh người bán" },
    ],
  },
  {
    title: "Chính sách",
    links: [
      { href: "/dieu-khoan", label: "Điều khoản sử dụng" },
      { href: "/chinh-sach-bao-mat", label: "Chính sách bảo mật" },
      { href: "/thanh-toan-va-giao-hang", label: "Thanh toán và giao hàng" },
    ],
  },
];

export async function SiteFooter() {
  "use cache";
  cacheLife("days"); // only the copyright year changes over time
  const year = new Date().getFullYear();

  return (
    <footer className="mt-8 border-t-4 border-brand bg-white text-sm">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-8 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 max-w-sm lg:col-span-1">
          <Link href="/" className="text-xl font-bold tracking-tight text-brand">
            Marketplate
          </Link>
          <p className="mt-2 leading-6 text-zinc-600">
            Sàn thương mại điện tử nhiều người bán. Các shop tự đăng sản phẩm, Marketplate duyệt trước khi hiển thị và giữ hàng cho bạn ngay khi đặt.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-xs font-semibold tracking-wide text-zinc-900 uppercase">{column.title}</h2>
            <ul className="mt-3 space-y-1">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-flex min-h-8 items-center text-zinc-600 transition-colors duration-150 hover:text-brand motion-reduce:transition-none">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-zinc-200 bg-zinc-50">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Marketplate. Giá niêm yết bằng đồng Việt Nam (₫).</p>
          <p>Thanh toán: Tiền mặt khi nhận hàng (COD)</p>
        </div>
      </div>
    </footer>
  );
}
