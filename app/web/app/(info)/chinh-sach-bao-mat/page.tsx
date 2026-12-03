import type { Metadata } from "next";
import { DocumentHeader, Section } from "@/features/policies/components/prose";

export const metadata: Metadata = { title: "Chính sách bảo mật" };

export default function PrivacyPage() {
  return (
    <>
      <DocumentHeader title="Chính sách bảo mật" updated="02/12/2026" />

      <Section title="1. Thông tin được lưu">
        <ul>
          <li>Tài khoản: họ tên, email, số điện thoại (không bắt buộc), mật khẩu ở dạng đã băm.</li>
          <li>Đơn hàng: tên người nhận, số điện thoại, địa chỉ nhận hàng, ghi chú, sản phẩm và giá lúc đặt.</li>
          <li>Phiên đăng nhập: thời điểm tạo và lần dùng gần nhất, để bạn xem các thiết bị đang đăng nhập.</li>
        </ul>
      </Section>

      <Section title="2. Dùng thông tin để làm gì">
        <ul>
          <li>Đăng nhập và bảo vệ tài khoản của bạn.</li>
          <li>Giao hàng: người bán của đơn thấy tên, số điện thoại và địa chỉ nhận hàng trong đơn đó, không thấy các đơn khác của bạn.</li>
          <li>Gửi email xác minh tài khoản và mã khôi phục mật khẩu.</li>
        </ul>
        <p>Marketplate không bán và không chia sẻ thông tin của bạn cho bên thứ ba vì mục đích quảng cáo.</p>
      </Section>

      <Section title="3. Cookie và dữ liệu trong trình duyệt">
        <ul>
          <li>Cookie phiên đăng nhập: chỉ dùng để giữ bạn đăng nhập. Cookie được đặt ở chế độ httpOnly, mã JavaScript trên trang không đọc được.</li>
          <li>Giỏ hàng: lưu ngay trong trình duyệt của bạn. Nội dung giỏ chỉ được gửi lên máy chủ để báo giá và khi bạn đặt hàng.</li>
          <li>Marketplate không dùng cookie quảng cáo hay công cụ theo dõi của bên thứ ba.</li>
        </ul>
      </Section>

      <Section title="4. Bảo vệ thông tin">
        <ul>
          <li>Mật khẩu được băm bằng thuật toán scrypt trước khi lưu, không ai đọc được mật khẩu gốc.</li>
          <li>Mỗi yêu cầu đều kiểm tra lại tài khoản và phiên đăng nhập. Tài khoản bị khoá không dùng được phiên cũ.</li>
          <li>Mã khôi phục mật khẩu có hiệu lực 15 phút và chỉ dùng được một lần.</li>
        </ul>
      </Section>

      <Section title="5. Quyền của bạn">
        <ul>
          <li>Xem và sửa họ tên, số điện thoại trong Hồ sơ.</li>
          <li>Đăng xuất từng thiết bị hoặc tất cả thiết bị.</li>
          <li>
            Xoá tài khoản trong mục Bảo mật. Sau khi xoá, bạn bị đăng xuất khỏi mọi thiết bị và không đăng nhập lại được. Các đơn hàng đã đặt vẫn được lưu để người bán đối soát, và email của
            tài khoản đã xoá không dùng lại được để đăng ký.
          </li>
        </ul>
      </Section>
    </>
  );
}
