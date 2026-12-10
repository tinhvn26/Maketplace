import { describe, expect, it } from "vitest";
import { listQuery } from "./people";

describe("listQuery", () => {
  it("keeps valid values and drops the rest", () => {
    expect(listQuery({ search: "  lan ", status: "LOCKED", page: "3" }, "status", ["ACTIVE", "LOCKED"])).toEqual({ q: "lan", value: "LOCKED", page: 3 });
    expect(listQuery({ search: ["a", "b"], status: "DELETED", page: "-2" }, "status", ["ACTIVE", "LOCKED"])).toEqual({ q: "", value: undefined, page: 1 });
    expect(listQuery({ page: "99999" }, "status", ["ACTIVE"]).page).toBe(500);
  });
});
