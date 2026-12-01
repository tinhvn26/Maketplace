import { describe, expect, it } from 'vitest';
import {
  InvalidFullNameError,
  InvalidRegistrationInputError,
} from '../errors/auth.errors.js';
import {
  AccountChangedError,
  InvalidAccountInputError,
} from '../errors/users.errors.js';
import {
  assertCredentialSnapshot,
  changeUserEmail,
  changeUserPassword,
  changeUserRole,
  changeUserStatus,
  createUser,
  deleteUser,
  promoteToFirstAdministrator,
  updateUserProfile,
  type User,
} from './user.js';

const t0 = new Date('2026-01-01T00:00:00Z');
const later = new Date('2026-02-01T00:00:00Z');

function make(overrides: Partial<User> = {}): User {
  return Object.freeze({
    id: 'u1',
    fullName: 'An Nguyen',
    emailNormalized: 'an@x.vn',
    passwordHash: 'hash',
    phoneNumber: null,
    status: 'ACTIVE',
    role: 'CUSTOMER',
    emailVerifiedAt: new Date('2026-01-02T00:00:00Z'),
    authVersion: 1,
    createdAt: t0,
    updatedAt: t0,
    deletedAt: null,
    ...overrides,
  } as User);
}

const user = make();
const admin = make({ role: 'ADMIN' });

describe('createUser', () => {
  const base = { id: 'n1', passwordHash: 'h', now: t0 };

  it('normalizes input and starts as an active customer', () => {
    expect(
      createUser({
        ...base,
        fullName: '  Binh ',
        email: ' B@X.VN ',
        phoneNumber: ' +84901234567 ',
      }),
    ).toEqual({
      id: 'n1',
      fullName: 'Binh',
      emailNormalized: 'b@x.vn',
      passwordHash: 'h',
      phoneNumber: '+84901234567',
      status: 'ACTIVE',
      role: 'CUSTOMER',
      emailVerifiedAt: null,
      authVersion: 0,
      createdAt: t0,
      updatedAt: t0,
      deletedAt: null,
    });
  });

  it('rejects invalid input with the registration errors', () => {
    expect(() =>
      createUser({ ...base, fullName: ' ', email: 'a@x.vn' }),
    ).toThrow(InvalidFullNameError);
    expect(() =>
      createUser({ ...base, fullName: 'A', email: 'nope' }),
    ).toThrow(InvalidRegistrationInputError);
    expect(() =>
      createUser({ ...base, fullName: 'A', email: 'a@x.vn', phoneNumber: 'x' }),
    ).toThrow(InvalidRegistrationInputError);
  });
});

describe('updateUserProfile', () => {
  it('returns the same user when nothing changes', () => {
    expect(updateUserProfile(user, { fullName: `  ${user.fullName} ` }, later)).toBe(user);
  });

  it('updates phone without touching authVersion', () => {
    const next = updateUserProfile(user, { phoneNumber: '+84901234567' }, later);
    expect(next).toMatchObject({ phoneNumber: '+84901234567', updatedAt: later });
    expect(next.authVersion).toBe(user.authVersion);
  });

  it('rejects invalid values', () => {
    expect(() => updateUserProfile(user, { fullName: '' }, later)).toThrow(InvalidFullNameError);
    expect(() => updateUserProfile(user, { phoneNumber: 'abc' }, later)).toThrow(
      InvalidAccountInputError,
    );
  });
});

describe('changeUserPassword', () => {
  it('bumps authVersion', () => {
    expect(changeUserPassword(user, 'new', later)).toMatchObject({
      passwordHash: 'new',
      authVersion: 2,
      updatedAt: later,
    });
  });
});

describe('changeUserEmail', () => {
  it('resets verification and bumps authVersion', () => {
    expect(changeUserEmail(user, 'new@x.vn', later)).toMatchObject({
      emailNormalized: 'new@x.vn',
      emailVerifiedAt: null,
      authVersion: user.authVersion + 1,
    });
  });

  it('rejects the same email', () => {
    expect(() => changeUserEmail(user, user.emailNormalized, later)).toThrow(
      'Email mới phải khác email hiện tại',
    );
  });
});

describe('deleteUser', () => {
  it('soft-deletes and bumps authVersion', () => {
    expect(deleteUser(user, later)).toMatchObject({
      deletedAt: later,
      authVersion: 2,
    });
  });
});

describe('changeUserStatus', () => {
  it('returns the same user when unchanged', () => {
    expect(changeUserStatus(user, 'ACTIVE', later)).toBe(user);
  });
  it('locks and bumps authVersion', () => {
    expect(changeUserStatus(user, 'LOCKED', later)).toMatchObject({
      status: 'LOCKED',
      authVersion: 2,
      updatedAt: later,
    });
  });
  it('rejects unknown status', () => {
    expect(() => changeUserStatus(user, 'X' as never, later)).toThrow(
      InvalidAccountInputError,
    );
  });
});

describe('changeUserRole', () => {
  it('returns the same user when unchanged', () => {
    expect(changeUserRole(admin, 'ADMIN', later)).toBe(admin);
  });
  it('changes role and bumps authVersion', () => {
    expect(changeUserRole(admin, 'CUSTOMER', later)).toMatchObject({
      role: 'CUSTOMER',
      authVersion: admin.authVersion + 1,
      updatedAt: later,
    });
  });
  it('rejects unknown role', () => {
    expect(() => changeUserRole(user, 'USER' as never, later)).toThrow(
      InvalidAccountInputError,
    );
  });
});

describe('promoteToFirstAdministrator', () => {
  it('promotes customers and employers', () => {
    expect(promoteToFirstAdministrator(user, later).role).toBe('ADMIN');
    expect(promoteToFirstAdministrator(make({ role: 'EMPLOYER' }), later).role).toBe('ADMIN');
  });
  it('returns an existing admin unchanged', () => {
    expect(promoteToFirstAdministrator(admin, later)).toBe(admin);
  });
  it('rejects unsupported roles', () => {
    expect(() =>
      promoteToFirstAdministrator(make({ role: 'USER' as never }), later),
    ).toThrow('Tài khoản có vai trò không được hỗ trợ');
  });
});

describe('assertCredentialSnapshot', () => {
  const snap = { expectedPasswordHash: 'hash', expectedAuthVersion: 1 };

  it('accepts a matching active user', () => {
    expect(() => assertCredentialSnapshot(user, snap)).not.toThrow();
  });
  it.each([
    ['null', null],
    ['version drift', { ...user, authVersion: 9 }],
    ['hash drift', { ...user, passwordHash: 'other' }],
    ['locked', { ...user, status: 'LOCKED' as const }],
    ['deleted', { ...user, deletedAt: later }],
  ])('throws on %s', (_n, u) => {
    expect(() => assertCredentialSnapshot(u, snap)).toThrow(AccountChangedError);
  });
});

describe('purity', () => {
  it('never mutates a frozen input', () => {
    expect(() => {
      updateUserProfile(user, { fullName: 'Z', phoneNumber: '+84901234567' }, later);
      changeUserPassword(user, 'n', later);
      changeUserEmail(user, 'n@x.vn', later);
      deleteUser(user, later);
      changeUserStatus(user, 'LOCKED', later);
      changeUserRole(user, 'ADMIN', later);
      promoteToFirstAdministrator(user, later);
    }).not.toThrow();
  });
});
