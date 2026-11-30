import { InventoryValidationError } from '../errors/inventory.errors.js';

export const MAX_STOCK_QUANTITY = 1_000_000_000;

export function inventoryId(value: unknown, label = 'mã định danh'): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > 100)
    throw new InventoryValidationError(`Cần ${label} hợp lệ`);
  return value.trim();
}

export function positiveQuantity(value: unknown, max = MAX_STOCK_QUANTITY) {
  if (
    !Number.isSafeInteger(value) ||
    (value as number) < 1 ||
    (value as number) > max
  )
    throw new InventoryValidationError(
      `Số lượng phải là số nguyên từ 1 đến ${max}`,
    );
  return value as number;
}

export function movementReason(value: unknown): string {
  if (
    typeof value !== 'string' ||
    !value.trim() ||
    Array.from(value.trim()).length > 200
  )
    throw new InventoryValidationError(
      'Lý do phải có từ 1 đến 200 ký tự',
    );
  return value.trim();
}

export function inventoryVersion(value: unknown): number {
  if (
    !Number.isSafeInteger(value) ||
    (value as number) < 0 ||
    (value as number) > 2_147_483_646
  )
    throw new InventoryValidationError('Phiên bản phải là số nguyên không âm');
  return value as number;
}

export function inventoryDate(value: Date): Date {
  if (!(value instanceof Date) || !Number.isFinite(value.getTime()))
    throw new InventoryValidationError('Cần mốc thời gian hợp lệ');
  return new Date(value.getTime());
}
