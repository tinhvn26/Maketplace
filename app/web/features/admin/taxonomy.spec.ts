import { describe, expect, it } from "vitest";
import { parseDefinitions } from "./taxonomy";

const row = (key: string, values: string, required = false) => ({ key, values, required });

describe("parseDefinitions", () => {
  it("splits values, trims, drops duplicates and blank rows", () => {
    expect(parseDefinitions([row(" Color ", "Trắng, Đen ,, Trắng", true), row("", ""), row("size", "S,M")])).toEqual([
      { key: "color", values: ["Trắng", "Đen"], required: true },
      { key: "size", values: ["S", "M"], required: false },
    ]);
  });

  it("reports half-filled rows and duplicate keys", () => {
    expect(parseDefinitions([row("", "S, M")])).toContain("cần một mã");
    expect(parseDefinitions([row("size", " , ")])).toContain("ít nhất một giá trị");
    expect(parseDefinitions([row("size", "S"), row("SIZE", "M")])).toContain("bị trùng");
  });

  it("allows clearing every attribute", () => {
    expect(parseDefinitions([row("", "")])).toEqual([]);
  });
});
