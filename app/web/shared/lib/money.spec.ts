import { describe, expect, it } from "vitest";
import { formatPriceFrom, formatVnd } from "./money";

describe("formatVnd", () => {
  it("groups thousands with dots and appends ₫", () => {
    expect(formatVnd(150000)).toBe("150.000₫");
    expect(formatVnd(7990000)).toBe("7.990.000₫");
    expect(formatVnd(0)).toBe("0₫");
  });
});

describe("formatPriceFrom", () => {
  it("shows a single price, a 'from' price for ranges, or a placeholder", () => {
    expect(formatPriceFrom(150000)).toBe("150.000₫");
    expect(formatPriceFrom(150000, 300000)).toBe("từ 150.000₫");
    expect(formatPriceFrom(150000, 150000)).toBe("150.000₫");
    expect(formatPriceFrom(null)).toBe("Liên hệ");
  });
});
