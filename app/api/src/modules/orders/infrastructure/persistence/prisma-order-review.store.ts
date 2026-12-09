import type { Prisma } from '../../../../platform/database/generated/client.js';
import type { PrismaService } from '../../../../platform/database/prisma.service.js';
import type { OrderReviewStore } from '../../application/ports/order-unit-of-work.js';
import type { OrderReview } from '../../domain/entities/order-review.js';

const fields = {
  id: true,
  orderId: true,
  variantId: true,
  productId: true,
  buyerId: true,
  rating: true,
  comment: true,
  createdAt: true,
} satisfies Prisma.OrderReviewSelect;

export class PrismaOrderReviewStore implements OrderReviewStore {
  constructor(private readonly db: PrismaService | Prisma.TransactionClient) {}

  async insert(review: OrderReview): Promise<void> {
    await this.db.orderReview.create({ data: review });
  }

  listByOrder(orderId: string): Promise<OrderReview[]> {
    return this.db.orderReview.findMany({
      where: { orderId },
      select: fields,
      orderBy: { createdAt: 'asc' },
    });
  }

  async listByProduct(query: {
    productId: string;
    page: number;
    limit: number;
  }) {
    const where = { productId: query.productId };
    const [rows, summary] = await Promise.all([
      this.db.orderReview.findMany({
        where,
        select: {
          ...fields,
          line: { select: { variantName: true } },
          buyer: { select: { fullName: true } },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.db.orderReview.aggregate({
        where,
        _count: true,
        _avg: { rating: true },
      }),
    ]);
    return {
      items: rows.map(({ line, buyer, ...review }) => ({
        ...review,
        variantName: line.variantName,
        buyerName: buyer.fullName,
      })),
      total: summary._count,
      average: summary._avg.rating,
    };
  }
}
