import { Injectable } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Response } from 'express';

// @nestjs/throttler does not export its metadata keys; rate-limit.guard.spec.ts fails if this one changes.
const DEFAULT_LIMIT = 'THROTTLER:LIMITdefault';

/**
 * Limits only routes marked with @Throttle. Unmarked routes pass untouched: the web
 * server reads the catalog for every visitor from one address, so a global limit would
 * throttle the whole site at once.
 */
@Injectable()
export class RateLimitGuard extends ThrottlerGuard {
  override async canActivate(context: ExecutionContext): Promise<boolean> {
    const limited = this.reflector.getAllAndOverride<unknown>(DEFAULT_LIMIT, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (limited === undefined) return true;
    context
      .switchToHttp()
      .getResponse<Response>()
      .setHeader('Cache-Control', 'no-store');
    return super.canActivate(context);
  }
}
