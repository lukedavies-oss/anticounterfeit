interface BucketState {
  tokens: number;
  lastRefill: number;
}

const buckets = new Map<string, BucketState>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfter: number;
}

export function consumeToken(
  key: string,
  limit = 60,
  intervalMs = 60_000
): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key) ?? { tokens: limit, lastRefill: now };
  const elapsed = now - bucket.lastRefill;
  if (elapsed > 0) {
    const refillTokens = Math.floor((elapsed / intervalMs) * limit);
    if (refillTokens > 0) {
      bucket.tokens = Math.min(limit, bucket.tokens + refillTokens);
      bucket.lastRefill = now;
    }
  }

  if (bucket.tokens <= 0) {
    const retryAfter = bucket.lastRefill + intervalMs - now;
    buckets.set(key, bucket);
    return { allowed: false, remaining: 0, retryAfter: Math.max(retryAfter, 0) };
  }

  bucket.tokens -= 1;
  buckets.set(key, bucket);
  return { allowed: true, remaining: bucket.tokens, retryAfter: 0 };
}

export function resetRateLimits(): void {
  buckets.clear();
}
