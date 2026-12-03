"use server";

// Relative imports so the unit test can mock them without path aliases.
import { redirect } from "next/navigation";
import { api } from "@/shared/api/client";
import { DEMO_ACCOUNTS } from "./demo";
import { errorMessage } from "@/shared/api/errors";
import type { FormState } from "@/shared/lib/form-state";
import type { TokenPair } from "@/shared/session/refresh";
import { safeNext } from "@/shared/lib/safe-next";
import { setSession } from "@/shared/session/session";

/** One-click sign-in for the public demo. Only works when the server sets DEMO_MODE=true and DEMO_PASSWORD. */
export async function demoLogin(role: string, next: string): Promise<FormState> {
  const password = process.env.DEMO_PASSWORD;
  if (process.env.DEMO_MODE !== "true" || !password) return { error: "Chế độ demo đang tắt." };
  const email = Object.hasOwn(DEMO_ACCOUNTS, role) ? DEMO_ACCOUNTS[role as keyof typeof DEMO_ACCOUNTS] : undefined;
  if (!email) return { error: "Tài khoản demo không hợp lệ." };

  const result = await api<TokenPair>("/auth/login", { method: "POST", body: { email, password }, auth: false });
  if (!result.ok) return { error: result.status === 401 ? "Chưa có tài khoản demo trên máy chủ này." : errorMessage(result, "login") };
  await setSession(result.data);
  redirect(safeNext(next, "/"));
}
