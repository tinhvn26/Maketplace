import { beforeEach, describe, expect, it } from 'vitest';
import type { OrderActor } from '../src/modules/orders/application/ports/order-unit-of-work.js';
import { OrderReviewService } from '../src/modules/orders/application/reviews/order-review.service.js';
import {
  placeOrder,
  type Order,
  type OrderStatus,
} from '../src/modules/orders/domain/entities/order.js';
import { reviewerName } from '../src/modules/orders/domain/entities/order-review.js';
import {
  OrderAccessDeniedError,
  OrderConflictError,
  OrderNotFoundError,
  OrderStateError,
  OrderValidationError,
} from '../src/modules/orders/domain/errors/order.errors.js';
import { InMemoryOrders } from './support/in-memory-orders.js';

const now = new Date('2026-12-09T00:00:00.000Z');
const buyer: OrderActor = { userId: 'buyer-1', role: 'CUSTOMER' };
const stranger: OrderActor = { userId: 'buyer-2', role: 'CUSTOMER' };

function order(id: string, status: OrderStatus, variants = ['v1', 'v2']): Order {
  const placed = placeOrder({
    id,
    checkoutId: `checkout-${id}`,
    buyerId: buyer.userId,
    shopId: 's1',
    reservationId: `reservation-${id}`,
    lines: variants.map((variantId) => ({
      variantId,
      productId: 'p1',
      productName: 'Áo thun',
      variantName: `Size ${variantId}`,
      sku: `SKU-${variantId}`,
      imageUrl: null,
      quantity: 1,
      unitPriceAmount: 100,
      lineTotalAmount: 100,
      productVersion: 1,
    })),
    shippingAddress: {
      recipientName: 'Lê Minh Mua',
      phoneNumber: '0900000000',
      addressLine: '1 Đường Số 1',
    },
    note: null,
    now,
  });
  return { ...placed, status };
}

describe('OrderReviewService', () => {
  let store: InMemoryOrders;
  let reviews: OrderReviewService;
  let sequence: number;

  beforeEach(() => {
    store = new InMemoryOrders();
    store.userNames.set(buyer.userId, 'Lê Minh Mua');
    store.orders.set('o1', order('o1', 'DELIVERED'));
    sequence = 0;
    reviews = new OrderReviewService(
      store,
      { next: () => `review-${++sequence}` },
      { now: () => now },
    );
  });

  it('lets the buyer review each delivered line once and lists it on the product', async () => {
    const saved = await reviews.review(
      'o1',
      { variantId: 'v1', rating: 5, comment: '  Vải đẹp, đúng size  ' },
      buyer,
    );
    expect(saved).toEqual({
      variantId: 'v1',
      rating: 5,
      comment: 'Vải đẹp, đúng size',
      createdAt: now,
    });
    await reviews.review('o1', { variantId: 'v2', rating: 2 }, buyer);

    await expect(
      reviews.review('o1', { variantId: 'v1', rating: 4 }, buyer),
    ).rejects.toBeInstanceOf(OrderConflictError);
    expect(await reviews.listForOrder('o1', buyer)).toHaveLength(2);

    expect(await reviews.listForProduct('p1', {})).toEqual({
      average: 3.5,
      total: 2,
      page: 1,
      limit: 20,
      items: [
        expect.objectContaining({ id: 'review-2', comment: null }),
        expect.objectContaining({
          id: 'review-1',
          rating: 5,
          variantName: 'Size v1',
          reviewer: 'L***a',
        }),
      ],
    });
    expect(await reviews.listForProduct('p-none', {})).toMatchObject({
      average: null,
      total: 0,
      items: [],
    });
  });

  it('refuses orders that are not delivered, not the buyer’s, or lines not in the order', async () => {
    store.orders.set('o2', order('o2', 'SHIPPED'));
    await expect(
      reviews.review('o2', { variantId: 'v1', rating: 5 }, buyer),
    ).rejects.toBeInstanceOf(OrderStateError);
    await expect(
      reviews.review('o1', { variantId: 'v1', rating: 5 }, stranger),
    ).rejects.toBeInstanceOf(OrderNotFoundError);
    await expect(
      reviews.listForOrder('o1', stranger),
    ).rejects.toBeInstanceOf(OrderNotFoundError);
    await expect(
      reviews.review('o1', { variantId: 'v9', rating: 5 }, buyer),
    ).rejects.toBeInstanceOf(OrderNotFoundError);
    store.inactiveUsers.add(buyer.userId);
    await expect(
      reviews.review('o1', { variantId: 'v1', rating: 5 }, buyer),
    ).rejects.toBeInstanceOf(OrderAccessDeniedError);
    expect(await reviews.listForProduct('p1', {})).toMatchObject({ total: 0 });
  });

  it.each([
    { rating: 0 },
    { rating: 6 },
    { rating: 4.5 },
    { rating: '5' },
    { rating: 5, comment: 'x'.repeat(1001) },
    { rating: 5, comment: 42 },
  ])('rejects invalid input %j', async (input) => {
    await expect(
      reviews.review('o1', { variantId: 'v1', ...input }, buyer),
    ).rejects.toBeInstanceOf(OrderValidationError);
  });

  it('treats a blank comment as no comment', async () => {
    expect(
      await reviews.review('o1', { variantId: 'v1', rating: 4, comment: '   ' }, buyer),
    ).toMatchObject({ comment: null });
  });

  it('shows only the first and last letter of the reviewer name', () => {
    expect(reviewerName('Lê Minh Mua')).toBe('L***a');
    expect(reviewerName('An')).toBe('A***n');
    expect(reviewerName('Á')).toBe('Á***');
    expect(reviewerName('  ')).toBe('Người mua');
    expect(reviewerName('Lê Thị Hà'.normalize('NFD'))).toBe(
      'L***' + 'à'.normalize('NFD'),
    );
  });
});
