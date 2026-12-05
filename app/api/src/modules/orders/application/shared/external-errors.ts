import {
  CatalogConflictError,
  CatalogNotFoundError,
  CatalogValidationError,
  CatalogVersionConflictError,
} from '../../../catalog/contracts/catalog-pricing.api.js';
import {
  InsufficientStockError,
  InventoryConflictError,
  InventoryNotFoundError,
  InventoryValidationError,
  ReservationStateError,
} from '../../../inventory/contracts/inventory.api.js';
import {
  OrderItemUnavailableError,
  OrderOutOfStockError,
  OrderPriceChangedError,
  OrderStockExpiredError,
  OrderValidationError,
  OrderVersionConflictError,
} from '../../domain/errors/order.errors.js';

export function translateExternal(error: unknown): never {
  if (error instanceof CatalogVersionConflictError)
    throw new OrderVersionConflictError();
  if (error instanceof CatalogConflictError) throw new OrderPriceChangedError();
  if (error instanceof CatalogNotFoundError)
    throw new OrderItemUnavailableError();
  if (
    error instanceof CatalogValidationError ||
    error instanceof InventoryValidationError
  )
    throw new OrderValidationError(error.message);
  if (error instanceof InsufficientStockError) throw new OrderOutOfStockError();
  if (error instanceof ReservationStateError)
    throw new OrderStockExpiredError();
  if (error instanceof InventoryConflictError)
    throw new OrderVersionConflictError('Hệ thống tồn kho đang bận; hãy thử lại');
  if (error instanceof InventoryNotFoundError)
    throw new OrderStockExpiredError();
  throw error;
}
