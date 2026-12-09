import type {
  OrderCheckoutRecord,
  OrderRepositories,
  OrderUnitOfWork,
} from '../../src/modules/orders/application/ports/order-unit-of-work.js';
import type { OrderReview } from '../../src/modules/orders/domain/entities/order-review.js';
import type { Order } from '../../src/modules/orders/domain/entities/order.js';
import {
  OrderConflictError,
  OrderVersionConflictError,
} from '../../src/modules/orders/domain/errors/order.errors.js';

export class InMemoryOrders implements OrderUnitOfWork {
  checkouts = new Map<string, OrderCheckoutRecord>();
  orders = new Map<string, Order>();
  shops = new Map<string, { ownerId: string; sellable: boolean }>();
  inactiveUsers = new Set<string>();
  reviews: OrderReview[] = [];
  userNames = new Map<string, string>();
  beforeNextRun?: () => void;

  async run<T>(work: (tx: OrderRepositories) => Promise<T>): Promise<T> {
    const hook = this.beforeNextRun;
    this.beforeNextRun = undefined;
    hook?.();
    const before = {
      checkouts: new Map(this.checkouts),
      orders: new Map(this.orders),
      reviews: [...this.reviews],
    };
    try {
      return await work(this.repositories());
    } catch (error) {
      Object.assign(this, before);
      throw error;
    }
  }

  read<T>(work: (tx: OrderRepositories) => Promise<T>): Promise<T> {
    return work(this.repositories());
  }

  private repositories(state: InMemoryOrders = this): OrderRepositories {
    return {
      orders: {
        async findCheckout(buyerId, idempotencyKey) {
          const checkout = [...state.checkouts.values()].find(
            (c) => c.buyerId === buyerId && c.idempotencyKey === idempotencyKey,
          );
          if (!checkout) return null;
          return {
            checkout,
            orders: [...state.orders.values()]
              .filter((o) => o.checkoutId === checkout.id)
              .sort((a, b) => (a.id < b.id ? -1 : 1)),
          };
        },
        async insertCheckout(checkout, orders) {
          const exists = [...state.checkouts.values()].some(
            (c) =>
              c.buyerId === checkout.buyerId &&
              c.idempotencyKey === checkout.idempotencyKey,
          );
          if (exists) throw new OrderConflictError('Checkout already exists');
          state.checkouts.set(checkout.id, checkout);
          for (const order of orders) state.orders.set(order.id, order);
        },
        async findById(id) {
          return state.orders.get(id) ?? null;
        },
        async list(q) {
          const rows = [...state.orders.values()]
            .filter(
              (o) =>
                (q.buyerId === undefined || o.buyerId === q.buyerId) &&
                (q.shopId === undefined || o.shopId === q.shopId) &&
                (q.status === undefined || o.status === q.status),
            )
            .sort(
              (a, b) =>
                b.createdAt.getTime() - a.createdAt.getTime() ||
                (a.id < b.id ? 1 : a.id > b.id ? -1 : 0),
            );
          return {
            items: rows.slice((q.page - 1) * q.limit, q.page * q.limit),
            total: rows.length,
          };
        },
        async save(order, expectedVersion) {
          if (state.orders.get(order.id)?.version !== expectedVersion)
            throw new OrderVersionConflictError();
          const saved = { ...order, version: expectedVersion + 1 };
          state.orders.set(saved.id, saved);
          return saved;
        },
      },
      reviews: {
        async insert(review) {
          state.reviews.push(review);
        },
        async listByOrder(orderId) {
          return state.reviews.filter((r) => r.orderId === orderId);
        },
        async listByProduct({ productId, page, limit }) {
          const rows = state.reviews
            .filter((r) => r.productId === productId)
            .reverse()
            .map((r) => ({
              ...r,
              variantName:
                state.orders
                  .get(r.orderId)
                  ?.lines.find((line) => line.variantId === r.variantId)
                  ?.variantName ?? '',
              buyerName: state.userNames.get(r.buyerId) ?? '',
            }));
          return {
            items: rows.slice((page - 1) * limit, page * limit),
            total: rows.length,
            average: rows.length
              ? rows.reduce((sum, r) => sum + r.rating, 0) / rows.length
              : null,
          };
        },
      },
      access: {
        async isActiveAccount(actor) {
          return !state.inactiveUsers.has(actor.userId);
        },
        async findShopState(shopId) {
          return state.shops.get(shopId) ?? null;
        },
      },
    };
  }
}
