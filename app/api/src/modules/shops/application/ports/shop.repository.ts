import type { ShopActor } from '../../contracts/shops.api.js';
import type { Shop } from '../../domain/entities/shop.js';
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

export interface ShopRepository extends ShopStore {
  transaction<T>(
    actorId: string,
    work: (store: ShopStore) => Promise<T>,
  ): Promise<T>;
}
