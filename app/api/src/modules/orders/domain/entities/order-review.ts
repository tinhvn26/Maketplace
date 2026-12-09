import {
  OrderNotFoundError,
  OrderStateError,
} from '../errors/order.errors.js';
import type { Order } from './order.js';

export interface OrderReview {
  id: string;
  orderId: string;
  variantId: string;
  productId: string;
  buyerId: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
}

export function reviewOrderLine(
  order: Order,
  input: {
    id: string;
    variantId: string;
    rating: number;
    comment: string | null;
    now: Date;
  },
): OrderReview {
  if (order.status !== 'DELIVERED')
    throw new OrderStateError('Chỉ đánh giá được đơn hàng đã giao');
  const line = order.lines.find((item) => item.variantId === input.variantId);
  if (!line)
    throw new OrderNotFoundError('Không tìm thấy sản phẩm này trong đơn hàng');
  return {
    id: input.id,
    orderId: order.id,
    variantId: line.variantId,
    productId: line.productId,
    buyerId: order.buyerId,
    rating: input.rating,
    comment: input.comment,
    createdAt: new Date(input.now),
  };
}

/** Reviews are public, so only the first and last letter of the buyer's name are shown. */
export function reviewerName(fullName: string): string {
  const letters = Array.from(
    new Intl.Segmenter('vi').segment(fullName.trim()),
    (part) => part.segment,
  );
  if (letters.length === 0) return 'Người mua';
  return `${letters[0]}***${letters.length > 1 ? letters[letters.length - 1] : ''}`;
}
