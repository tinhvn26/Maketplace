import { InventoryValidationError } from '../errors/inventory.errors.js';
import {
  inventoryDate,
  inventoryId,
} from '../policies/inventory-input.policy.js';

export interface Warehouse {
  id: string;
  /** null = platform warehouse, managed by administrators. */
  shopId: string | null;
  name: string;
  code: string;
  /** Lower value is allocated first. */
  priority: number;
  isActive: boolean;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

function name(value: unknown): string {
  if (
    typeof value !== 'string' ||
    !value.trim() ||
    Array.from(value.trim()).length > 100
  )
    throw new InventoryValidationError(
      'Tên kho phải có từ 1 đến 100 ký tự',
    );
  return value.trim();
}

function code(value: unknown): string {
  const normalized =
    typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (!/^[A-Z0-9][A-Z0-9_-]{0,31}$/.test(normalized))
    throw new InventoryValidationError(
      'Mã kho phải có từ 1 đến 32 ký tự gồm chữ cái, chữ số, gạch ngang hoặc gạch dưới',
    );
  return normalized;
}

function priority(value: unknown): number {
  if (
    !Number.isInteger(value) ||
    (value as number) < 0 ||
    (value as number) > 1000
  )
    throw new InventoryValidationError(
      'Độ ưu tiên của kho phải là số nguyên từ 0 đến 1000',
    );
  return value as number;
}

export function createWarehouse(input: {
  id: string;
  shopId: string | null;
  name: string;
  code: string;
  priority?: number;
  now: Date;
}): Warehouse {
  return {
    id: inventoryId(input.id, 'mã kho'),
    shopId:
      input.shopId === null
        ? null
        : inventoryId(input.shopId, 'mã cửa hàng'),
    name: name(input.name),
    code: code(input.code),
    priority: priority(input.priority ?? 100),
    isActive: true,
    version: 0,
    createdAt: inventoryDate(input.now),
    updatedAt: inventoryDate(input.now),
  };
}

export function updateWarehouse(
  warehouse: Warehouse,
  changes: { name?: string; priority?: number; isActive?: boolean },
  now: Date,
): Warehouse {
  if (
    typeof changes !== 'object' ||
    changes === null ||
    (changes.name === undefined &&
      changes.priority === undefined &&
      changes.isActive === undefined)
  )
    throw new InventoryValidationError(
      'Hãy cung cấp ít nhất một thông tin kho cần cập nhật',
    );
  if (changes.isActive !== undefined && typeof changes.isActive !== 'boolean')
    throw new InventoryValidationError('isActive phải là true hoặc false');
  return {
    ...warehouse,
    name: changes.name === undefined ? warehouse.name : name(changes.name),
    priority:
      changes.priority === undefined
        ? warehouse.priority
        : priority(changes.priority),
    isActive: changes.isActive ?? warehouse.isActive,
    updatedAt: inventoryDate(now),
  };
}
