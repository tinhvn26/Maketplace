import {
  type InventoryReservations,
  ReservationStateError,
} from '../../../inventory/contracts/inventory.api.js';
import type { Order } from '../../domain/entities/order.js';
import {
  OrderAccessDeniedError,
  OrderNotFoundError,
  OrderStateError,
  OrderVersionConflictError,
} from '../../domain/errors/order.errors.js';
import {
  orderId,
  orderVersion,
} from '../../domain/policies/order-input.policy.js';
import type {
  OrderAccessReader,
  OrderActor,
  OrderUnitOfWork,
} from '../ports/order-unit-of-work.js';
import { translateExternal } from './external-errors.js';
import { toOrderView, type OrderView } from './order-view.js';

export async function findVisible(
  unitOfWork: OrderUnitOfWork,
  id: unknown,
  visible: (order: Order) => boolean,
): Promise<Order> {
  const order = await unitOfWork.read((tx) => tx.orders.findById(orderId(id)));
  if (!order || !visible(order)) throw new OrderNotFoundError();
  return order;
}

export async function requireActiveAccount(
  access: OrderAccessReader,
  actor: OrderActor,
): Promise<void> {
  if (!(await access.isActiveAccount(actor)))
    throw new OrderAccessDeniedError(
      'Cần tài khoản đang hoạt động với quyền hiện tại',
    );
}

export async function transition(
  unitOfWork: OrderUnitOfWork,
  id: unknown,
  version: unknown,
  steps: {
    visible: (order: Order) => boolean;
    next: (order: Order) => Order;
    inventory: (order: Order) => Promise<unknown>;
    recheck: (access: OrderAccessReader) => Promise<void>;
  },
): Promise<OrderView> {
  const expected = orderVersion(version);
  const current = await findVisible(unitOfWork, id, steps.visible);
  if (current.version !== expected && !alreadyApplied(current, steps.next))
    throw new OrderVersionConflictError();
  const next = steps.next(current);
  await steps.inventory(current).catch(translateExternal);
  if (next === current) return toOrderView(current);
  return toOrderView(
    await unitOfWork.run(async (tx) => {
      await steps.recheck(tx.access);
      const fresh = await tx.orders.findById(current.id);
      if (
        fresh &&
        fresh.version !== expected &&
        alreadyApplied(fresh, steps.next)
      )
        return fresh;
      if (fresh?.version !== expected) throw new OrderVersionConflictError();
      return tx.orders.save(next, expected);
    }),
  );
}

function alreadyApplied(order: Order, next: (order: Order) => Order) {
  try {
    return next(order) === order;
  } catch (error) {
    if (error instanceof OrderStateError) return false;
    throw error;
  }
}

export async function releaseForCancel(
  reservations: InventoryReservations,
  reservationId: string,
): Promise<void> {
  const shipped = new OrderStateError(
    'Hàng của đơn này đã được giao',
  );
  try {
    await reservations.release(reservationId, { refuseIfShipped: true });
  } catch (error) {
    if (!(error instanceof ReservationStateError)) throw error;
    const { status } = await reservations.get(reservationId);
    if (status !== 'EXPIRED') throw shipped;
  }
}
