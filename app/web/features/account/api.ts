import "server-only";
import { api, type ApiResult } from "@/shared/api/client";

export interface AuthSession {
  id: string;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
  current: boolean;
}

/** Active sessions of the signed-in user (GET /auth/sessions). */
export function listMySessions(): Promise<ApiResult<AuthSession[]>> {
  return api<AuthSession[]>("/auth/sessions");
}
