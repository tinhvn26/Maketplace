import type { ShopActor } from '../../contracts/shops.api.js';
import type { Shop, ShopStatus } from '../../domain/entities/shop.js';
import type { ShopAccount } from '../../domain/policies/shop-access.policy.js';

export const SHOP_REPOSITORY = Symbol('SHOP_REPOSITORY');

export interface ShopWithOwnerState {
  shop: Shop;
  ownerActive: boolean;
}

export interface ShopStore {
  findActiveAccount(actor: ShopActor): Promise<ShopAccount | null>;
  findById(id: string): Promise<Shop | null>;
  findWithOwnerState(id: string): Promise<ShopWithOwnerState | null>;
  findManyWithOwnerState(ids: readonly string[]): Promise<ShopWithOwnerState[]>;
  listByOwner(ownerId: string): Promise<Shop[]>;
  insert(shop: Shop): Promise<Shop>;
  save(shop: Shop, expectedVersion: number): Promise<Shop>;
  saveStatus(shop: Shop, expectedVersion: number): Promise<Shop>;
}

export interface AdminShopQuery {
  q?: string;
  status?: ShopStatus;
  page: number;
  limit: number;
}

export interface AdminShopRow {
  shop: Shop;
  /** null when the owner's account no longer exists. */
  owner: { fullName: string; email: string; active: boolean } | null;
}

export interface ShopRepository extends ShopStore {
  /** Every shop, newest first, with its owner, for administrators. */
  listForAdmin(
    query: AdminShopQuery,
  ): Promise<{ items: AdminShopRow[]; total: number }>;
  transaction<T>(
    actorId: string,
    work: (store: ShopStore) => Promise<T>,
  ): Promise<T>;
}
