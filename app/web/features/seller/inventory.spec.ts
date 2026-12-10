import { describe, expect, it } from "vitest";
import { variantDirectory } from "./inventory";
import type { SellerProduct, SellerVariant } from "./products";

const variant = (id: string, name: string): SellerVariant => ({ id, sku: id.toUpperCase(), name, priceAmount: 1000, currency: "VND", isActive: true, attributes: {}, images: [] });
const product = (name: string, variants: SellerVariant[]) => ({ name, variants }) as SellerProduct;

describe("variantDirectory", () => {
  it("groups variants by product and names each one for the stock table", () => {
    const { groups, byId } = variantDirectory([product("Cốc gốm", [variant("v1", "Xanh"), variant("v2", "Trắng")]), product("Nháp trống", [])]);
    expect(groups).toEqual([
      {
        label: "Cốc gốm",
        options: [
          { id: "v1", name: "Xanh · V1" },
          { id: "v2", name: "Trắng · V2" },
        ],
      },
    ]);
    expect(byId.get("v2")).toEqual({ productName: "Cốc gốm", variantName: "Trắng", sku: "V2" });
  });
});
