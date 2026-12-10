import Link from "next/link";
import { formatDateTime } from "@/features/orders/components/order-parts";
import { getMe } from "@/shared/session/session";
import { Pagination } from "@/shared/ui/pagination";
import { buttonClass } from "@/shared/ui/ui";
import { deleteUser } from "../actions";
import { listShops, listUsers } from "../api";
import { listQuery, ROLE_LABEL, USER_ROLES } from "../people";
import { adminErrorMessage } from "../reviews";
import { ShopStatusForm, UserControls } from "./people-forms";
import { DeleteForm } from "./taxonomy-forms";

const PAGE_SIZE = 20;
type Params = Promise<Record<string, string | string[] | undefined>>;

const fieldClass = "min-h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none";

function pageHref(path: string, query: Record<string, string | undefined>, page: number) {
  const params = new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1])));
  if (page > 1) params.set("page", String(page));
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

function Badge({ ok, children }: { ok: boolean; children: string }) {
  return <span className={`rounded px-2 py-0.5 text-xs font-medium ring-1 ${ok ? "bg-green-50 text-green-800 ring-green-200" : "bg-red-50 text-red-800 ring-red-200"}`}>{children}</span>;
}

export async function UserManager({ searchParams }: { searchParams: Params }) {
  const raw = await searchParams;
  const { q, value: status, page } = listQuery(raw, "status", ["ACTIVE", "LOCKED"] as const);
  const role = USER_ROLES.find((item) => item === raw.role);
  const [result, me] = await Promise.all([listUsers({ q, role, status, page, limit: PAGE_SIZE }), getMe()]);

  return (
    <div className="space-y-3">
      <h1 className="text-lg font-semibold text-zinc-900">Người dùng</h1>
      {/* A plain GET form: filters live in the URL and work without JavaScript. */}
      <form action="/admin/users" className="flex flex-wrap gap-2 rounded border border-zinc-200 bg-white p-3">
        <input name="search" defaultValue={q} placeholder="Tên hoặc email" aria-label="Tìm theo tên hoặc email" className={`${fieldClass} min-w-48 flex-1`} />
        <select name="role" defaultValue={role ?? ""} aria-label="Vai trò" className={fieldClass}>
          <option value="">Mọi vai trò</option>
          {USER_ROLES.map((item) => (
            <option key={item} value={item}>
              {ROLE_LABEL[item]}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status ?? ""} aria-label="Trạng thái" className={fieldClass}>
          <option value="">Mọi trạng thái</option>
          <option value="ACTIVE">Đang hoạt động</option>
          <option value="LOCKED">Đã khoá</option>
        </select>
        <button type="submit" className={buttonClass("outline", "min-h-10")}>
          Lọc
        </button>
      </form>

      {!result.ok ? (
        <p role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {adminErrorMessage(result)}
        </p>
      ) : result.data.users.length === 0 ? (
        <p className="rounded border border-zinc-200 bg-white px-4 py-10 text-center text-sm text-zinc-600">Không có tài khoản nào khớp.</p>
      ) : (
        <>
          <p className="text-sm text-zinc-500">{result.data.total} tài khoản</p>
          <ul className="divide-y divide-zinc-100 rounded border border-zinc-200 bg-white">
            {result.data.users.map((user) => (
              <li key={user.id}>
                <details className="group px-3 py-3 text-sm">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 flex-1 basis-56">
                      <span className="block font-medium text-zinc-900">
                        {user.fullName}
                        {user.id === me?.id && <span className="font-normal text-zinc-500"> (bạn)</span>}
                      </span>
                      <span className="block truncate text-xs text-zinc-500">
                        {user.email} · tham gia {formatDateTime(user.createdAt)}
                      </span>
                    </span>
                    <span className="text-zinc-700">{ROLE_LABEL[user.role]}</span>
                    <Badge ok={user.status === "ACTIVE"}>{user.status === "ACTIVE" ? "Hoạt động" : "Đã khoá"}</Badge>
                    {user.id !== me?.id && <span className="text-brand group-open:hidden">Quản lý</span>}
                  </summary>
                  {/* Changing your own role or lock would end this very session; another admin does that. */}
                  {user.id !== me?.id && (
                    <div className="mt-3 space-y-3 border-t border-zinc-100 pt-3">
                      <UserControls user={user} />
                      <DeleteForm
                        action={deleteUser}
                        idField="userId"
                        id={user.id}
                        version={0}
                        question={`Xoá tài khoản ${user.email}? Không khôi phục được; đơn hàng và shop của người này vẫn được giữ.`}
                      />
                    </div>
                  )}
                </details>
              </li>
            ))}
          </ul>
          <Pagination page={page} pages={result.data.pages} href={(n) => pageHref("/admin/users", { search: q, role, status }, n)} />
        </>
      )}
    </div>
  );
}

export async function ShopManager({ searchParams }: { searchParams: Params }) {
  const { q, value: status, page } = listQuery(await searchParams, "status", ["ACTIVE", "SUSPENDED"] as const);
  const result = await listShops({ q, status, page, limit: PAGE_SIZE });

  return (
    <div className="space-y-3">
      <h1 className="text-lg font-semibold text-zinc-900">Shop</h1>
      <form action="/admin/shops" className="flex flex-wrap gap-2 rounded border border-zinc-200 bg-white p-3">
        <input name="search" defaultValue={q} placeholder="Tên hoặc đường dẫn shop" aria-label="Tìm theo tên hoặc đường dẫn" className={`${fieldClass} min-w-48 flex-1`} />
        <select name="status" defaultValue={status ?? ""} aria-label="Trạng thái" className={fieldClass}>
          <option value="">Mọi trạng thái</option>
          <option value="ACTIVE">Đang hoạt động</option>
          <option value="SUSPENDED">Đang tạm khoá</option>
        </select>
        <button type="submit" className={buttonClass("outline", "min-h-10")}>
          Lọc
        </button>
      </form>

      {!result.ok ? (
        <p role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {adminErrorMessage(result)}
        </p>
      ) : result.data.items.length === 0 ? (
        <p className="rounded border border-zinc-200 bg-white px-4 py-10 text-center text-sm text-zinc-600">Không có shop nào khớp.</p>
      ) : (
        <>
          <p className="text-sm text-zinc-500">{result.data.total} shop</p>
          <ul className="divide-y divide-zinc-100 rounded border border-zinc-200 bg-white">
            {result.data.items.map((shop) => (
              <li key={shop.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-3 text-sm">
                <span className="min-w-0 flex-1 basis-56">
                  <span className="block font-medium text-zinc-900">
                    {shop.status === "ACTIVE" ? (
                      <Link href={`/shops/${shop.id}`} className="hover:text-brand">
                        {shop.name}
                      </Link>
                    ) : (
                      shop.name
                    )}
                  </span>
                  <span className="block truncate text-xs text-zinc-500">
                    /{shop.slug} · {shop.owner ? `${shop.owner.fullName} (${shop.owner.email})` : "Chủ shop đã xoá tài khoản"}
                    {shop.owner && !shop.owner.active && " · tài khoản chủ shop đang bị khoá"}
                  </span>
                </span>
                <Badge ok={shop.status === "ACTIVE"}>{shop.status === "ACTIVE" ? "Hoạt động" : "Tạm khoá"}</Badge>
                <Link href={`/admin/orders?shopId=${shop.id}`} className="text-brand hover:underline">
                  Đơn hàng
                </Link>
                <ShopStatusForm shop={shop} />
              </li>
            ))}
          </ul>
          <Pagination page={page} pages={result.data.pages} href={(n) => pageHref("/admin/shops", { search: q, status }, n)} />
        </>
      )}
    </div>
  );
}
