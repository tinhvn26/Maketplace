import {
  reviewOrderLine,
  reviewerName,
  type OrderReview,
} from '../../domain/entities/order-review.js';
import {
  OrderAlreadyReviewedError,
  OrderNotFoundError,
} from '../../domain/errors/order.errors.js';
import {
  orderId,
  orderPaging,
  reviewInput,
} from '../../domain/policies/order-input.policy.js';
import type {
  OrderActor,
  OrderUnitOfWork,
} from '../ports/order-unit-of-work.js';
import { findVisible, requireActiveAccount } from '../shared/order-transition.js';

export interface OrderReviewView {
  variantId: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
}

export interface ProductReviewView {
  id: string;
  rating: number;
  comment: string | null;
  variantName: string;
  reviewer: string;
  createdAt: Date;
}

export interface ProductReviewPage {
  average: number | null;
  total: number;
  page: number;
  limit: number;
  items: ProductReviewView[];
}

const toOrderReviewView = (review: OrderReview): OrderReviewView => ({
  variantId: review.variantId,
  rating: review.rating,
  comment: review.comment,
  createdAt: review.createdAt,
});

export class OrderReviewService {
  constructor(
    private readonly unitOfWork: OrderUnitOfWork,
    private readonly ids: { next(): string },
    private readonly clock: { now(): Date },
  ) {}

  async review(
    id: unknown,
    input: { variantId: unknown; rating: unknown; comment?: unknown },
    actor: OrderActor,
  ): Promise<OrderReviewView> {
    const fields = reviewInput(input);
    const key = orderId(id);
    return this.unitOfWork.run(async (tx) => {
      await requireActiveAccount(tx.access, actor);
      const order = await tx.orders.findById(key);
      if (!order || order.buyerId !== actor.userId)
        throw new OrderNotFoundError();
      const review = reviewOrderLine(order, {
        ...fields,
        id: this.ids.next(),
        now: this.clock.now(),
      });
      const existing = await tx.reviews.listByOrder(order.id);
      if (existing.some((item) => item.variantId === review.variantId))
        throw new OrderAlreadyReviewedError();
      await tx.reviews.insert(review);
      return toOrderReviewView(review);
    });
  }

  async listForOrder(
    id: unknown,
    actor: OrderActor,
  ): Promise<OrderReviewView[]> {
    const order = await findVisible(
      this.unitOfWork,
      id,
      (o) => o.buyerId === actor.userId,
    );
    const reviews = await this.unitOfWork.read((tx) =>
      tx.reviews.listByOrder(order.id),
    );
    return reviews.map(toOrderReviewView);
  }

  async listForProduct(
    productId: unknown,
    query: { page?: unknown; limit?: unknown },
  ): Promise<ProductReviewPage> {
    const { page, limit } = orderPaging(query.page, query.limit);
    const result = await this.unitOfWork.read((tx) =>
      tx.reviews.listByProduct({
        productId: orderId(productId),
        page,
        limit,
      }),
    );
    return {
      average:
        result.average === null ? null : Math.round(result.average * 10) / 10,
      total: result.total,
      page,
      limit,
      items: result.items.map((review) => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        variantName: review.variantName,
        reviewer: reviewerName(review.buyerName),
        createdAt: review.createdAt,
      })),
    };
  }
}
