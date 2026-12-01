import type { ReservationStatus } from '../domain/entities/reservation.js';

export interface ReserveStockRequest {
  idempotencyKey: string;
  reference: string;
  lines: Array<{ variantId: string; quantity: number }>;
}

export interface ReservationAllocation {
  variantId: string;
  warehouseId: string;
  quantity: number;
  shipped: boolean;
}

export interface ReservationResult {
  reservationId: string;
  reference: string;
  status: ReservationStatus;
  expiresAt: Date | null;
  allocations: ReservationAllocation[];
}
