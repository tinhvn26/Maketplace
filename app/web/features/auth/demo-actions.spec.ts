import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { apiMock, setSessionMock } = vi.hoisted(() => ({ apiMock: vi.fn(), setSessionMock: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));
vi.mock("@/shared/api/client", () => ({ api: apiMock }));
vi.mock("@/shared/session/session", () => ({ setSession: setSessionMock }));

const { demoLogin } = await import("./demo-actions");

describe("demoLogin", () => {
  beforeEach(() => {
    apiMock.mockReset();
    setSessionMock.mockReset();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("refuses when demo mode is off, without calling the API", async () => {
    vi.stubEnv("DEMO_MODE", "false");
    vi.stubEnv("DEMO_PASSWORD", "secret");
    await expect(demoLogin("buyer", "/")).resolves.toEqual({ error: "Chế độ demo đang tắt." });
    expect(apiMock).not.toHaveBeenCalled();
  });

  it("refuses without a configured password and for unknown roles", async () => {
    vi.stubEnv("DEMO_MODE", "true");
    vi.stubEnv("DEMO_PASSWORD", "");
    await expect(demoLogin("buyer", "/")).resolves.toEqual({ error: "Chế độ demo đang tắt." });
    vi.stubEnv("DEMO_PASSWORD", "secret");
    await expect(demoLogin("root", "/")).resolves.toEqual({ error: "Tài khoản demo không hợp lệ." });
    expect(apiMock).not.toHaveBeenCalled();
  });

  it("signs in as the role's demo account and follows a safe next path", async () => {
    vi.stubEnv("DEMO_MODE", "true");
    vi.stubEnv("DEMO_PASSWORD", "secret");
    apiMock.mockResolvedValue({ ok: true, status: 200, data: { accessToken: "a", refreshToken: "r" } });
    await expect(demoLogin("buyer", "/checkout")).rejects.toThrow("redirect:/checkout");
    expect(apiMock).toHaveBeenCalledWith("/auth/login", {
      method: "POST",
      body: { email: "buyer@demo.example.com", password: "secret" },
      auth: false,
    });
    expect(setSessionMock).toHaveBeenCalledOnce();
    await expect(demoLogin("buyer", "//evil.example")).rejects.toThrow("redirect:/");
  });

  it("explains a missing seed instead of a wrong password", async () => {
    vi.stubEnv("DEMO_MODE", "true");
    vi.stubEnv("DEMO_PASSWORD", "secret");
    apiMock.mockResolvedValue({ ok: false, status: 401, validation: null, retryAfter: null, code: null });
    await expect(demoLogin("admin", "/")).resolves.toEqual({ error: "Chưa có tài khoản demo trên máy chủ này." });
  });
});
