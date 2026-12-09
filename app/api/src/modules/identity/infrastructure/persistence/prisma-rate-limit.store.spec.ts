import 'reflect-metadata';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { PrismaService } from '../../../../platform/database/prisma.service.js';
import { PrismaRateLimitStore } from './prisma-rate-limit.store.js';

describe('PrismaRateLimitStore with SQLite', () => {
  let prisma: PrismaService;
  let otherPrisma: PrismaService;
  let store: PrismaRateLimitStore;
  let otherStore: PrismaRateLimitStore;
  let directory: string;
  const now = 1_000_000;

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'marketplate-rate-limit-test-'));
    const databaseUrl = `file:${join(directory, 'test.db').replaceAll('\\', '/')}`;
    vi.stubEnv('DATABASE_URL', databaseUrl);
    const connection = await new PrismaBetterSqlite3({
      url: databaseUrl,
    }).connect();
    try {
      const migrations = new URL(
        '../../../../../prisma/migrations/',
        import.meta.url,
      );
      const folders = (await readdir(migrations, { withFileTypes: true }))
        .filter((entry) => entry.isDirectory())
        .sort((left, right) => left.name.localeCompare(right.name));
      for (const folder of folders) {
        await connection.executeScript(
          await readFile(
            new URL(`${folder.name}/migration.sql`, migrations),
            'utf8',
          ),
        );
      }
    } finally {
      await connection.dispose();
    }
    prisma = new PrismaService();
    otherPrisma = new PrismaService();
    await Promise.all([prisma.$connect(), otherPrisma.$connect()]);
    store = new PrismaRateLimitStore(prisma);
    otherStore = new PrismaRateLimitStore(otherPrisma);
  });

  beforeEach(async () => {
    await prisma.rateLimitBucket.deleteMany();
  });

  afterAll(async () => {
    await Promise.all([prisma?.$disconnect(), otherPrisma?.$disconnect()]);
    vi.unstubAllEnvs();
    if (directory) {
      const target = resolve(directory);
      if (
        !target.startsWith(resolve(tmpdir()) + sep) ||
        !target.includes('marketplate-rate-limit-test-')
      ) {
        throw new Error(
          'Refusing to remove a directory outside the test workspace',
        );
      }
      await rm(target, { recursive: true, force: true });
    }
  });

  const consume = (target: PrismaRateLimitStore, key = 'login:client') =>
    target.increment(key, 60_000, 5);

  afterEach(() => vi.restoreAllMocks());

  it('atomically counts concurrent requests from separate database connections', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(now);
    const records = await Promise.all(
      Array.from({ length: 12 }, (_, index) =>
        consume(index % 2 === 0 ? store : otherStore),
      ),
    );
    expect(records.filter((record) => !record.isBlocked)).toHaveLength(5);
    expect(Math.max(...records.map((record) => record.totalHits))).toBe(6);
    expect(
      await prisma.rateLimitBucket.findUniqueOrThrow({
        where: { key: 'login:client' },
      }),
    ).toMatchObject({ count: 6, resetAt: BigInt(now + 60_000) });
  });

  it('blocks until the fixed window resets and reports the wait in seconds', async () => {
    const time = vi.spyOn(Date, 'now').mockReturnValue(now);
    for (let i = 0; i < 5; i++) await consume(store);
    time.mockReturnValue(now + 10_500);
    expect(await consume(store)).toEqual({
      totalHits: 6,
      timeToExpire: 50,
      isBlocked: true,
      timeToBlockExpire: 50,
    });
    time.mockReturnValue(now + 60_000);
    expect(await consume(store)).toMatchObject({
      totalHits: 1,
      isBlocked: false,
      timeToBlockExpire: 0,
    });
  });

  it('persists counters across adapter instances without extending the fixed window', async () => {
    const time = vi.spyOn(Date, 'now').mockReturnValue(now);
    await consume(store);
    time.mockReturnValue(now + 10_000);
    expect(await consume(new PrismaRateLimitStore(otherPrisma))).toMatchObject({
      totalHits: 2,
      timeToExpire: 50,
    });
  });

  it('keeps separate endpoint or client keys in independent buckets', async () => {
    await consume(store);
    await consume(store);
    expect(await consume(store, 'register:client')).toMatchObject({
      totalHits: 1,
    });
    expect(await consume(store, 'login:other-client')).toMatchObject({
      totalHits: 1,
    });
    expect(await consume(store)).toMatchObject({ totalHits: 3 });
  });
});
