import { describe, expect, it } from "vitest";
import type { PublicVariant } from "./api";
import { optionStates, resolveSelection } from "./variants";

const variant = (id: string, attributes: Record<string, string>, priceAmount = 100000): PublicVariant => ({
  id,
  sku: id,
  name: Object.values(attributes).join(" / "),
  priceAmount,
  currency: "VND",
  isActive: true,
  attributes,
  images: [],
});

const shirts = [
  variant("DEN-M", { color: "Đen", size: "M" }),
  variant("DEN-L", { color: "Đen", size: "L" }),
  variant("TRANG-M", { color: "Trắng", size: "M" }),
  variant("TRANG-L", { color: "Trắng", size: "L" }),
];

const valuesOf = (states: ReturnType<typeof optionStates>, key: string) =>
  Object.fromEntries(states.find((o) => o.key === key)!.values.map((v) => [v.value, v.state]));

describe("resolveSelection", () => {
  it("finds the variant once every attribute is chosen", () => {
    expect(resolveSelection(shirts, { color: "Đen", size: "M" })?.sku).toBe("DEN-M");
    expect(resolveSelection(shirts, { color: "Đen" })).toBeNull();
    expect(resolveSelection(shirts, { color: "Xanh", size: "M" })).toBeNull();
  });

  it("returns the only variant without any choice", () => {
    const single = variant("ONE", { color: "Trắng" });
    expect(resolveSelection([single], {})?.sku).toBe("ONE");
    const plain = variant("PLAIN", {});
    expect(resolveSelection([plain], {})?.sku).toBe("PLAIN");
  });

  it("matches variants whose optional attributes differ", () => {
    const mugs = [variant("MUG", { material: "Gốm" }), variant("MUG-250", { material: "Gốm", capacity: "250ml" })];
    expect(resolveSelection(mugs, { material: "Gốm" })?.sku).toBe("MUG");
    expect(resolveSelection(mugs, { material: "Gốm", capacity: "250ml" })?.sku).toBe("MUG-250");
  });
});

describe("optionStates", () => {
  it("lists attribute keys in first-seen order with every value", () => {
    const states = optionStates(shirts, {}, null);
    expect(states.map((o) => o.key)).toEqual(["color", "size"]);
    expect(states[0].values.map((v) => v.value)).toEqual(["Đen", "Trắng"]);
  });

  it("marks a value sold out when every matching variant is out of stock", () => {
    const stock = { "DEN-M": true, "DEN-L": true, "TRANG-M": true, "TRANG-L": false };
    expect(valuesOf(optionStates(shirts, { color: "Trắng" }, stock), "size")).toEqual({ M: "available", L: "soldout" });
    expect(valuesOf(optionStates(shirts, { color: "Đen" }, stock), "size")).toEqual({ M: "available", L: "available" });
  });

  it("marks a value impossible when no variant has it with the other choices", () => {
    const gap = [variant("DEN-M", { color: "Đen", size: "M" }), variant("DEN-XL", { color: "Đen", size: "XL" }), variant("BE-M", { color: "Be", size: "M" })];
    expect(valuesOf(optionStates(gap, { color: "Be" }, null), "size")).toEqual({ M: "available", XL: "impossible" });
    // A key's own selection does not restrict its alternatives.
    expect(valuesOf(optionStates(gap, { color: "Be" }, null), "color")).toEqual({ Đen: "available", Be: "available" });
  });

  it("follows the category's definition order when given", () => {
    const shuffled = [variant("A", { size: "L", color: "Đen" }), variant("B", { size: "S", color: "Trắng" }), variant("C", { size: "M", color: "Đen" })];
    const definitions = [
      { key: "color", values: ["Trắng", "Đen"], required: true },
      { key: "size", values: ["S", "M", "L", "XL"], required: true },
    ];
    const states = optionStates(shuffled, {}, null, definitions);
    expect(states.map((o) => o.key)).toEqual(["color", "size"]);
    expect(states[1].values.map((v) => v.value)).toEqual(["S", "M", "L"]);
  });

  it("flags the selected values", () => {
    const states = optionStates(shirts, { size: "L" }, null);
    expect(states[1].values.find((v) => v.value === "L")!.selected).toBe(true);
    expect(states[1].values.find((v) => v.value === "M")!.selected).toBe(false);
  });
});

describe("variants without distinguishing attributes", () => {
  const plain = [variant("SMALL", {}), variant("LARGE", {})];
  plain[0].name = "Hộp nhỏ";
  plain[1].name = "Hộp lớn";

  it("offers the variant names as the choice", () => {
    const states = optionStates(plain, {}, null);
    expect(states.map((o) => o.key)).toEqual(["variant"]);
    expect(states[0].values.map((v) => v.value)).toEqual(["Hộp nhỏ", "Hộp lớn"]);
  });

  it("resolves the chosen name to its variant", () => {
    expect(resolveSelection(plain, { variant: "Hộp lớn" })?.sku).toBe("LARGE");
    expect(resolveSelection(plain, {})).toBeNull();
  });
});
