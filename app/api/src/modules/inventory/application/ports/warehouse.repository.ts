import type { Warehouse } from '../../domain/entities/warehouse.js';

export interface WarehouseRepository {
  insert(warehouse: Warehouse): Promise<void>;
  findById(id: string): Promise<Warehouse | null>;
  listByShop(shopId: string | null): Promise<Warehouse[]>;
  save(warehouse: Warehouse, expectedVersion: number): Promise<Warehouse>;
}
