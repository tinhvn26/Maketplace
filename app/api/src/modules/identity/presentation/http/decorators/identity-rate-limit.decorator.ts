import { SetMetadata } from '@nestjs/common';

export const IDENTITY_RATE_LIMIT = Symbol('IDENTITY_RATE_LIMIT');

export interface IdentityRateLimitOptions {
  scope: string;
  limit?: number;
  windowMs?: number;
}

export const IdentityRateLimit = (options: IdentityRateLimitOptions) =>
  SetMetadata(IDENTITY_RATE_LIMIT, options);
