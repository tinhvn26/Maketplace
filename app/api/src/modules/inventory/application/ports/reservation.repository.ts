import type { Reservation } from '../../domain/entities/reservation.js';

export interface ReservationRepository {
  findById(id: string): Promise<Reservation | null>;
  findByIdempotencyKey(key: string): Promise<Reservation | null>;
  insert(reservation: Reservation): Promise<void>;
  save(reservation: Reservation, expectedVersion: number): Promise<Reservation>;
  findExpiredIds(now: Date, limit: number): Promise<string[]>;
}
