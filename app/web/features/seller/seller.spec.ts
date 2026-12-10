import { describe, expect, it } from "vitest";
import { SLUG, slugify } from "./seller";

describe("slugify", () => {
  it.each([
    ["Áo thun Đen size M", "ao-thun-den-size-m"],
    ["  Cửa hàng   Phố Cổ!! ", "cua-hang-pho-co"],
    ["Đồ gia dụng & nhà bếp", "do-gia-dung-nha-bep"],
    ["Trà Thái Nguyên", "tra-thai-nguyen"],
    ["!!!", ""],
  ])("%s → %s", (name, slug) => {
    expect(slugify(name)).toBe(slug);
  });

  it("produces what the API accepts, even when cut at the length limit", () => {
    const slug = slugify(`${"Cà phê ".repeat(40)}rang xay`);
    expect(slug.length).toBeLessThanOrEqual(180);
    expect(slug).toMatch(SLUG);
  });

  it("handles names typed with combining accents (NFD)", () => {
    expect(slugify("Áo".normalize("NFD"))).toBe("ao");
  });
});
