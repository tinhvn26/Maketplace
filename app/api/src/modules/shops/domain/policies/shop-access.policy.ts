import type { UserRole } from '../../../identity/contracts/identity.roles.js';
import type { ShopStatus } from '../entities/shop.js';

export interface ShopAccount {
  id: string;
  role: UserRole;
}

export function mayManageShop(ownerId: string, account: ShopAccount): boolean {
  return account.role === 'ADMIN' || ownerId === account.id;
}

export function isSellableShop(
  shop: { status: ShopStatus },
  ownerActive: boolean,
): boolean {
  return shop.status === 'ACTIVE' && ownerActive;
}
