import {
  InvalidFullNameError,
  InvalidRegistrationInputError,
} from '../errors/auth.errors.js';
import {
  AccountChangedError,
  InvalidAccountInputError,
} from '../errors/users.errors.js';
import {
  isValidEmail,
  isValidFullName,
  isValidPhoneNumber,
} from '../policies/user-input.policy.js';
import { isUserRole, type UserRole } from '../types/user-role.type.js';
import type { UserStatus } from '../types/user-status.type.js';

export interface User {
  id: string;
  fullName: string;
  emailNormalized: string;
  passwordHash: string;
  phoneNumber: string | null;
  status: UserStatus;
  role: UserRole;
  emailVerifiedAt: Date | null;
  authVersion: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface CreateUserInput {
  readonly id: string;
  readonly fullName: unknown;
  readonly email: unknown;
  readonly passwordHash: string;
  readonly phoneNumber?: unknown;
  readonly now: Date;
}

export interface UpdateUserProfileInput {
  readonly fullName?: unknown;
  readonly phoneNumber?: unknown;
}

export interface CredentialSnapshot {
  expectedPasswordHash: string;
  expectedAuthVersion: number;
}

export function isUserDeleted(user: User): boolean {
  return user.deletedAt !== null;
}

export function isUserActive(user: User): boolean {
  return user.status === 'ACTIVE' && user.deletedAt === null;
}

export function createUser(input: CreateUserInput): User {
  if (!isValidFullName(input.fullName)) throw new InvalidFullNameError();
  const emailNormalized =
    typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  if (!isValidEmail(emailNormalized)) {
    throw new InvalidRegistrationInputError(
      'Email phải là địa chỉ email hợp lệ',
    );
  }
  if (
    input.phoneNumber !== undefined &&
    !isValidPhoneNumber(input.phoneNumber)
  ) {
    throw new InvalidRegistrationInputError(
      'Số điện thoại phải có từ 7 đến 15 chữ số, có thể bắt đầu bằng +',
    );
  }
  return {
    id: input.id,
    fullName: input.fullName.trim(),
    emailNormalized,
    passwordHash: input.passwordHash,
    phoneNumber: input.phoneNumber?.trim() ?? null,
    status: 'ACTIVE',
    role: 'CUSTOMER',
    emailVerifiedAt: null,
    authVersion: 0,
    createdAt: input.now,
    updatedAt: input.now,
    deletedAt: null,
  };
}

export function updateUserProfile(user: User, changes: UpdateUserProfileInput, now: Date): User {
  let fullName = user.fullName;
  let phoneNumber = user.phoneNumber;
  if (changes.fullName !== undefined) {
    if (!isValidFullName(changes.fullName)) throw new InvalidFullNameError();
    fullName = changes.fullName.trim();
  }
  if (changes.phoneNumber !== undefined) {
    if (!isValidPhoneNumber(changes.phoneNumber)) {
      throw new InvalidAccountInputError(
        'Số điện thoại phải có từ 7 đến 15 chữ số, có thể bắt đầu bằng +',
      );
    }
    phoneNumber = changes.phoneNumber?.trim() ?? null;
  }
  if (fullName === user.fullName && phoneNumber === user.phoneNumber) {
    return user;
  }
  return { ...user, fullName, phoneNumber, updatedAt: now };
}

export function changeUserPassword(user: User, passwordHash: string, now: Date): User {
  return {
    ...user,
    passwordHash,
    authVersion: user.authVersion + 1,
    updatedAt: now,
  };
}

export function changeUserEmail(user: User, emailNormalized: string, now: Date): User {
  if (emailNormalized === user.emailNormalized) {
    throw new InvalidAccountInputError('Email mới phải khác email hiện tại');
  }
  return {
    ...user,
    emailNormalized,
    emailVerifiedAt: null,
    authVersion: user.authVersion + 1,
    updatedAt: now,
  };
}

export function deleteUser(user: User, now: Date): User {
  return {
    ...user,
    deletedAt: now,
    authVersion: user.authVersion + 1,
    updatedAt: now,
  };
}

export function changeUserStatus(user: User, status: UserStatus, now: Date): User {
  if (status !== 'ACTIVE' && status !== 'LOCKED') {
    throw new InvalidAccountInputError(
      'Trạng thái người dùng không được hỗ trợ',
    );
  }
  if (status === user.status) return user;
  return { ...user, status, authVersion: user.authVersion + 1, updatedAt: now };
}

export function changeUserRole(user: User, role: UserRole, now: Date): User {
  if (!isUserRole(role)) {
    throw new InvalidAccountInputError('Vai trò người dùng không được hỗ trợ');
  }
  if (role === user.role) return user;
  return { ...user, role, authVersion: user.authVersion + 1, updatedAt: now };
}

export function promoteToFirstAdministrator(user: User, now: Date): User {
  if (user.role === 'ADMIN') return user;
  if (user.role !== 'CUSTOMER' && user.role !== 'EMPLOYER') {
    throw new Error('Tài khoản có vai trò không được hỗ trợ');
  }
  return changeUserRole(user, 'ADMIN', now);
}

export function assertCredentialSnapshot(user: User | null, snapshot: CredentialSnapshot): asserts user is User {
  if (
    user === null ||
    !isUserActive(user) ||
    user.passwordHash !== snapshot.expectedPasswordHash ||
    user.authVersion !== snapshot.expectedAuthVersion
  ) {
    throw new AccountChangedError();
  }
}
