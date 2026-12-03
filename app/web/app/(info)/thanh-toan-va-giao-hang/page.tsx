import type { Metadata } from "next";
import Link from "next/link";
import { DocumentHeader, Section } from "@/features/policies/components/prose";

export const metadata: Metadata = { title: "Thanh toán và giao hàng" };

export default function PaymentShippingPage() {
  return (
    <>
      <DocumentHeader title="Thanh toán và giao hàng" updated="02/12/2026" />

      <Section title="1. Thanh toán">
        <ul>
          <li>Marketplate hiện chỉ nhận thanh toán bằng tiền mặt khi nhận hàng (COD). Chưa có thanh toán bằng thẻ hay ví điện tử.</li>
          <li>Số tiền phải trả là tổng tiền hàng ghi trên đơn, tính bằng đồng Việt Nam.</li>
          <li>Bạn trả tiền trực tiếp cho người giao hàng của shop khi nhận hàng.</li>
        </ul>
      </Section>

      <Section title="2. Phí vận chuyển">
        <p>Miễn phí vận chuyển cho mọi đơn hàng.</p>
      </Section>

      <Section title="3. Giao hàng">
        <ul>
          <li>Mỗi shop tự giao đơn của mình. Đặt hàng từ nhiều shop cùng lúc sẽ nhận nhiều kiện riêng.</li>
          <li>Người bán xác nhận đơn, sau đó chuyển sang Đang giao khi gửi hàng và Đã giao khi bạn nhận được.</li>
          <li>
            Theo dõi trạng thái và thời điểm của từng bước trong{" "}
            <Link href="/account/orders" className="text-brand hover:underline">
              Đơn mua
            </Link>
            .
          </li>
        </ul>
      </Section>

      <Section title="4. Huỷ đơn và đổi trả">
        <ul>
          <li>Bạn tự huỷ được đơn khi đơn còn Chờ xác nhận. Không mất phí, vì bạn chưa phải thanh toán.</li>
          <li>Sau khi người bán xác nhận, chỉ người bán hoặc quản trị viên huỷ được đơn.</li>
          <li>Sàn chưa hỗ trợ đổi trả trực tuyến cho đơn đã giao.</li>
        </ul>
      </Section>
    </>
  );
}
