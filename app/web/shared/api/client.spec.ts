import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({}), headers: async () => ({}) }));

const { callApi } = await import("./client");

const respond = (status: number, body: unknown) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));

describe("callApi", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("exposes the business error code from the API body", async () => {
    respond(409, { statusCode: 409, code: "ORDER_PRICE_CHANGED", message: "x" });
    const result = await callApi("/orders");
    expect(result.ok).toBe(false);
    expect(!result.ok && result.code).toBe("ORDER_PRICE_CHANGED");
    expect(!result.ok && result.message).toBe("x");
  });

  it("sends FormData as multipart, leaving the boundary header to fetch", async () => {
    respond(201, { id: "asset" });
    const form = new FormData();
    form.set("shopId", "shop");
    await callApi("/media/assets", { method: "POST", body: form });
    const [, init] = vi.mocked(fetch).mock.calls[0];
    expect(init?.body).toBe(form);
    expect(init?.headers).not.toHaveProperty("content-type");
  });

  it("uses null when the error body has no code", async () => {
    respond(400, { statusCode: 400, message: ["Số điện thoại không hợp lệ"] });
    const result = await callApi("/orders");
    expect(!result.ok && result.code).toBeNull();
  });
});
