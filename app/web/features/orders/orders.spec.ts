import { describe, expect, it } from "vitest";
import type { ApiFailure } from "@/shared/api/errors";
import { orderErrorMessage } from "./orders";

const fail = (status: number, code: string | null = null, validation: string[] | null = null): ApiFailure => ({
  ok: false,
  status,
  code,
  validation,
  retryAfter: null,
});


describe("orderErrorMessage", () => {
  it("explains order business errors", () => {
    expect(orderErrorMessage(fail(409, "ORDER_PRICE_CHANGED"))).toBe("Giá vừa thay đổi. Kiểm tra lại giỏ rồi đặt lại.");
    expect(orderErrorMessage(fail(409, "ORDER_OUT_OF_STOCK"))).toBe("Một số sản phẩm không đủ hàng.");
    expect(orderErrorMessage(fail(409, "ORDER_ITEM_UNAVAILABLE"))).toBe("Một số sản phẩm đã ngừng bán.");
    expect(orderErrorMessage(fail(409, "ORDER_STATE_CONFLICT"))).toBe("Đơn đã đổi trạng thái, không thể thực hiện thao tác này.");
    expect(orderErrorMessage(fail(409, "ORDER_VERSION_CONFLICT"))).toBe("Đơn vừa được cập nhật ở nơi khác. Tải lại trang rồi thử lại.");
  });

  it("shows the API validation message and falls back to the generic text", () => {
    expect(orderErrorMessage(fail(400, null, ["Số điện thoại không hợp lệ"]))).toBe("Số điện thoại không hợp lệ");
    expect(orderErrorMessage(fail(0))).toBe("Không kết nối được máy chủ, vui lòng thử lại.");
  });
});
