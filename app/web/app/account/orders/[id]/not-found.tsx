import { NotFoundPanel } from "@/shared/ui/not-found-panel";

export default function OrderNotFound() {
  return <NotFoundPanel title="Không tìm thấy đơn hàng" message="Đơn hàng không tồn tại hoặc không thuộc tài khoản của bạn." />;
}
