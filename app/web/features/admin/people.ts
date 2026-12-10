import type { Me } from "@/shared/session/session";

// Shapes mirror GET /admin/users (docs/API.md) and GET /admin/shops (docs/Catalog.md); dates arrive as strings.

export type AdminUser = Me;
export type UserRole = Me["role"];

export interface UserPage {
  users: AdminUser[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export const USER_ROLES = ["CUSTOMER", "EMPLOYER", "ADMIN"] as const;
export const ROLE_LABEL: Record<UserRole, string> = { CUSTOMER: "Khách hàng", EMPLOYER: "Employer", ADMIN: "Quản trị viên" };

export interface AdminShop {
  id: string;
  name: string;
  slug: string;
  status: "ACTIVE" | "SUSPENDED";
  version: number;
  createdAt: string;
  owner: { fullName: string; email: string; active: boolean } | null;
}

export interface ShopPage {
  items: AdminShop[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

/** Reads ?search=&page=&<filter>= leniently: anything invalid is dropped, never sent to the API. Not `q`: the header search box owns that. */
export function listQuery<T extends string>(raw: Record<string, string | string[] | undefined>, filter: string, allowed: readonly T[]) {
  const text = (value: string | string[] | undefined) => (typeof value === "string" ? value : "");
  const q = text(raw.search).trim().slice(0, 100);
  const value = allowed.find((item) => item === raw[filter]);
  const page = Math.min(500, Math.max(1, Number.parseInt(text(raw.page), 10) || 1));
  return { q, value, page };
}
