import 'reflect-metadata';
import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Throttle, type ThrottlerStorage } from '@nestjs/throttler';
import { describe, expect, it, vi } from 'vitest';
import { RateLimitGuard } from './rate-limit.guard.js';

@Throttle({ default: { limit: 120, ttl: 60_000 } })
class LimitedController {
  @Throttle({ default: { limit: 10 } })
  login() {}

  profile() {}
}

class OpenController {
  read() {}
}

function setup(controller: new () => object, method: string, hits = 1) {
  const increment = vi.fn<ThrottlerStorage['increment']>().mockResolvedValue({
    totalHits: hits,
    timeToExpire: 42,
    isBlocked: hits > 10,
    timeToBlockExpire: hits > 10 ? 42 : 0,
  });
  const header = vi.fn();
  const context = {
    getClass: () => controller,
    getHandler: () =>
      (controller.prototype as unknown as Record<string, () => void>)[method],
    switchToHttp: () => ({
      getRequest: () => ({ ip: '192.0.2.10', headers: {} }),
      getResponse: () => ({ header, setHeader: header }),
    }),
  } as unknown as ExecutionContext;
  const guard = new RateLimitGuard(
    { throttlers: [{ ttl: 60_000, limit: 120 }] },
    { increment },
    new Reflector(),
  );
  return { guard, context, increment, header };
}

describe('RateLimitGuard', () => {
  it('leaves routes without @Throttle untouched', async () => {
    const open = setup(OpenController, 'read');
    await expect(open.guard.canActivate(open.context)).resolves.toBe(true);
    expect(open.increment).not.toHaveBeenCalled();
    expect(open.header).not.toHaveBeenCalled();
  });

  it('counts marked routes with the method limit over the controller default', async () => {
    const login = setup(LimitedController, 'login');
    const profile = setup(LimitedController, 'profile');
    await login.guard.canActivate(login.context);
    await profile.guard.canActivate(profile.context);
    expect(login.increment).toHaveBeenCalledWith(
      expect.any(String),
      60_000,
      10,
      60_000,
      'default',
    );
    expect(profile.increment.mock.calls[0][2]).toBe(120);
    expect(login.increment.mock.calls[0][0]).not.toBe(
      profile.increment.mock.calls[0][0],
    );
    expect(login.header).toHaveBeenCalledWith('Cache-Control', 'no-store');
  });

  it('answers 429 with Retry-After once the storage reports a block', async () => {
    const blocked = setup(LimitedController, 'login', 11);
    await expect(blocked.guard.canActivate(blocked.context)).rejects.toMatchObject(
      { status: 429 },
    );
    expect(blocked.header).toHaveBeenCalledWith('Retry-After', 42);
  });
});
