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
  });

  it("uses null when the error body has no code", async () => {
    respond(400, { statusCode: 400, message: ["Số điện thoại không hợp lệ"] });
    const result = await callApi("/orders");
    expect(!result.ok && result.code).toBeNull();
  });
});
