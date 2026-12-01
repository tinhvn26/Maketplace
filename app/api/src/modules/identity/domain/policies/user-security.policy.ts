import { LastAdminError } from '../errors/users.errors.js';

export interface UserSecurityState {
  role: string;
  status: string;
  deletedAt: Date | null;
}

export interface AdministrativeChange {
  role?: string;
  status?: string;
  deleted?: boolean;
}

export function isActiveAdministrator(user: UserSecurityState | null): boolean {
  return (
    user !== null &&
    user.role === 'ADMIN' &&
    user.status === 'ACTIVE' &&
    user.deletedAt === null
  );
}

export function removesAdministratorAccess(
  change: AdministrativeChange,
): boolean {
  return (
    change.deleted === true ||
    change.status === 'LOCKED' ||
    change.role === 'CUSTOMER' ||
    change.role === 'EMPLOYER'
  );
}

export function canRemoveAdministratorAccess(
  user: UserSecurityState,
  activeAdministratorCount: number,
): boolean {
  return !isActiveAdministrator(user) || activeAdministratorCount > 1;
}

export function assertKeepsAdministrator(
  before: UserSecurityState,
  after: UserSecurityState,
  activeAdministratorCount: number,
): void {
  if (
    isActiveAdministrator(before) &&
    !isActiveAdministrator(after) &&
    activeAdministratorCount <= 1
  ) {
    throw new LastAdminError();
  }
}
