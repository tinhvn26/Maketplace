# Marketplate Web

Frontend Next.js 16 (App Router, Cache Components) + React 19 + Tailwind CSS 4. Hiện có:

- **Tài khoản:** đăng ký, đăng nhập, khôi phục mật khẩu, hồ sơ, bảo mật, thiết bị đăng nhập.
- **Người mua:** trang chủ, tìm kiếm có bộ lọc, chi tiết sản phẩm, trang shop, giỏ hàng, thanh toán khi nhận hàng, đơn mua (xem, huỷ).
- **Demo:** nút "Dùng thử nhanh" trên trang đăng nhập khi bật `DEMO_MODE`.

Kênh người bán và trang quản trị chưa có (giai đoạn 2, 3). Đặc tả: [docs/superpowers/specs/2026-12-02-web-buyer-design.md](../../docs/superpowers/specs/2026-12-02-web-buyer-design.md).

## Chạy

Chạy trong `app/web`, cổng `3001` (backend dùng `3000`).

```bash
npm ci
npm run dev
```

Mở http://localhost:3001.

### Biến môi trường

Xem [.env.example](.env.example). Mọi biến đều chỉ dùng phía server.

| Biến | Ý nghĩa |
|---|---|
| `API_URL` | Địa chỉ Next.js gọi tới backend. Mặc định `http://localhost:3000`. |
| `MEDIA_BASE_URL` | Gốc URL ảnh mà backend trả về (`MEDIA_PUBLIC_BASE_URL` của API), dùng cho `next/image`. |
| `DEMO_MODE` | `true` để hiện nút đăng nhập demo. |
| `DEMO_PASSWORD` | Mật khẩu chung của tài khoản demo do seed tạo. Không bao giờ gửi xuống trình duyệt. |

### Chạy với dữ liệu demo

1. Tạo database demo và chạy backend ở cổng 3100 theo [app/api/demo/README.md](../api/demo/README.md).
2. Chạy web trỏ vào backend đó (Git Bash):

   ```bash
   API_URL=http://localhost:3100 MEDIA_BASE_URL=http://localhost:3100 DEMO_MODE=true DEMO_PASSWORD=Demo@2026 npm run dev
   ```

   Trong Claude Code, cấu hình `web-demo` ở `.claude/launch.json` làm đúng việc này.

## Kiểm tra

```bash
npx tsc --noEmit
npm run lint
npm test          # vitest: logic giỏ hàng, bộ lọc, chọn biến thể, đặt hàng, đăng nhập demo, kiến trúc
npm run build
```

`npm run build` prerender trang chủ kèm dữ liệu catalog, nên **backend phải chạy** lúc build (đặt `API_URL` cho đúng). Không gọi được API thì build dừng với lỗi "Không tải được danh mục".

## Cấu trúc thư mục (feature-based)

```text
app/                 # chỉ route: page/layout/not-found, metadata, <Suspense>; render component của feature
  _components/       # khung trang dùng chung cho mọi route: header, footer
features/<tên>/      # một nghiệp vụ: auth, account, catalog, cart, checkout, orders, policies
  components/        # giao diện của nghiệp vụ (server và client component)
  api.ts             # đọc dữ liệu từ backend (server-only)
  actions.ts         # Server Actions (ghi dữ liệu, kiểm tra input từ trình duyệt)
  *.ts, *.spec.ts    # logic thuần và test đặt cạnh nhau
shared/
  api/               # client gọi backend, kiểu lỗi
  session/           # cookie phiên, JWT, refresh, getMe/requireMe
  ui/                # bộ UI chung: nút, ô nhập, phân trang...
  lib/               # tiện ích không thuộc nghiệp vụ nào: tiền tệ, form state, safeNext
```

Quy tắc phụ thuộc, được `architecture.spec.ts` kiểm tra tự động:

- `app` → `features` → `shared`. `shared` không import `features` hay `app`; `features` không import `app`.
- Feature được dùng feature khác (ví dụ `checkout` dùng `cart`), nhưng không được tạo vòng phụ thuộc.
- Trong cùng một feature dùng import tương đối (`./`, `../`); khác feature hoặc sang `shared` thì dùng alias `@/`.
- Không có file `index.ts` gom export: một barrel trộn module server-only với component client sẽ kéo code server vào bundle trình duyệt.

## Ghi chú kỹ thuật

- `features/catalog/api.ts`: đọc dữ liệu công khai, cache bằng `'use cache'` + `cacheLife('minutes')` + `cacheTag('catalog')`.
- Dữ liệu theo người dùng (đơn hàng, phiên đăng nhập) và tồn kho không cache, render trong `<Suspense>`.
- Token phiên chỉ nằm trong cookie httpOnly; trình duyệt không gọi thẳng API.
- Giỏ hàng lưu ở localStorage (`features/cart/cart.ts` là logic thuần có test, `features/cart/store.ts` nối với React). Giá được báo lại qua `POST /catalog/quote` mỗi khi mở giỏ hoặc trang thanh toán.
- Next.js bản này khác các bản trước. Đọc [AGENTS.md](AGENTS.md) và tài liệu trong `node_modules/next/dist/docs/` trước khi sửa.
