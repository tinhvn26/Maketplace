import type { ShopActor } from '../../../shops/contracts/shops.api.js';

export interface InventoryAccessReader {
  isActiveAccount(actor: ShopActor): Promise<boolean>;
  findShopState(shopId: string): Promise<{ ownerId: string; sellable: boolean } | null>;
}
