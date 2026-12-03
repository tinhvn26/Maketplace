import type { Metadata } from "next";
import Link from "next/link";
import { DocumentHeader, Section } from "@/features/policies/components/prose";

export const metadata: Metadata = { title: "Điều khoản sử dụng" };

export default function TermsPage() {
  return (
    <>
      <DocumentHeader title="Điều khoản sử dụng" updated="02/12/2026" />

      <Section title="1. Về Marketplate">
        <p>
          Marketplate là sàn thương mại điện tử nhiều người bán. Mỗi shop tự đăng sản phẩm, đặt giá và chịu trách nhiệm về hàng hoá của mình. Marketplate duyệt sản phẩm của người bán trước khi
          hiển thị và vận hành việc đặt hàng, giữ hàng giữa người mua và shop.
        </p>
        <p>Khi tạo tài khoản hoặc đặt hàng, bạn đồng ý với các điều khoản dưới đây.</p>
      </Section>

      <Section title="2. Tài khoản">
        <ul>
          <li>Bạn cần cung cấp họ tên và email đúng. Email dùng để xác minh tài khoản và khôi phục mật khẩu.</li>
          <li>Bạn tự giữ bí mật mật khẩu. Mỗi lần đăng nhập có hiệu lực tối đa 7 ngày.</li>
          <li>
            Bạn có thể xem và đăng xuất từng thiết bị trong{" "}
            <Link href="/account/sessions" className="text-brand hover:underline">
              Thiết bị đăng nhập
            </Link>
            . Đổi mật khẩu sẽ đăng xuất mọi thiết bị.
          </li>
          <li>Tài khoản vi phạm điều khoản có thể bị khoá. Tài khoản bị khoá không đăng nhập và không đặt hàng được.</li>
        </ul>
      </Section>

      <Section title="3. Đặt hàng">
        <ul>
          <li>Giỏ hàng có sản phẩm của nhiều shop sẽ được tách thành nhiều đơn, mỗi shop một đơn.</li>
          <li>Giá, tên sản phẩm và địa chỉ nhận hàng được ghi lại lúc đặt. Người bán đổi giá sau đó không làm thay đổi đơn của bạn.</li>
          <li>Nếu giá thay đổi hoặc hàng không đủ ngay lúc bạn đặt, hệ thống sẽ báo và không tạo đơn.</li>
          <li>Hàng được giữ cho bạn ngay khi đơn được tạo.</li>
          <li>Đơn đi qua các bước: Chờ xác nhận, Đã xác nhận, Đang giao, Đã giao.</li>
        </ul>
      </Section>

      <Section title="4. Huỷ đơn">
        <ul>
          <li>Bạn tự huỷ được đơn khi đơn còn ở trạng thái Chờ xác nhận, trong mục Đơn mua.</li>
          <li>Sau khi người bán xác nhận, chỉ người bán hoặc quản trị viên huỷ được đơn và phải ghi rõ lý do.</li>
          <li>Đơn đang giao hoặc đã giao không huỷ được.</li>
          <li>Khi đơn bị huỷ, hàng được trả lại kho của shop.</li>
        </ul>
      </Section>

      <Section title="5. Người bán">
        <ul>
          <li>Mọi tài khoản đều có thể mở shop. Quyền quản lý shop thuộc về chủ shop.</li>
          <li>Sản phẩm mới và các thay đổi của sản phẩm đang bán phải được duyệt trước khi hiển thị.</li>
          <li>Người bán chịu trách nhiệm xác nhận, giao hàng và cập nhật trạng thái đơn đúng thực tế.</li>
          <li>Shop vi phạm có thể bị tạm ngừng. Khi đó toàn bộ sản phẩm của shop bị ẩn và không đặt được.</li>
        </ul>
      </Section>

      <Section title="6. Hành vi không được phép">
        <ul>
          <li>Đăng hàng cấm, hàng giả hoặc thông tin sai về sản phẩm.</li>
          <li>Đặt đơn ảo, dùng thông tin của người khác.</li>
          <li>Gửi yêu cầu tự động với tần suất cao hoặc tìm cách can thiệp vào hệ thống. Các yêu cầu vượt giới hạn sẽ bị từ chối tạm thời.</li>
        </ul>
      </Section>

      <Section title="7. Thay đổi điều khoản">
        <p>Điều khoản có thể được cập nhật. Ngày cập nhật gần nhất ghi ở đầu trang.</p>
      </Section>
    </>
  );
}
