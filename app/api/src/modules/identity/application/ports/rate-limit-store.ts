export const RATE_LIMIT_STORE = Symbol('RATE_LIMIT_STORE');

export interface ConsumeRateLimitInput {
  key: string;
  limit: number;
  windowMs: number;
  now: number;
}

export interface RateLimitBucket {
  count: number;
  resetAt: number;
}

export interface RateLimitStore {
  consume(input: ConsumeRateLimitInput): Promise<RateLimitBucket>;
}
