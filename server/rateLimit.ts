interface RateLimitBucket {
  failures: number[];
  lockedUntil: number;
}

class SlidingWindowRateLimiter {
  private buckets = new Map<string, RateLimitBucket>();

  public check(key: string, maxAttempts: number, windowMs = 5 * 60 * 1000): {
    allowed: boolean;
    retryAfterSeconds: number;
  } {
    const now = Date.now();
    const bucket = this.buckets.get(key);
    if (!bucket) {
      return {allowed: true, retryAfterSeconds: 0};
    }

    if (bucket.lockedUntil > now) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((bucket.lockedUntil - now) / 1000)),
      };
    }

    bucket.failures = bucket.failures.filter((ts) => now - ts < windowMs);
    if (bucket.failures.length >= maxAttempts) {
      bucket.lockedUntil = now + windowMs;
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil(windowMs / 1000),
      };
    }

    return {allowed: true, retryAfterSeconds: 0};
  }

  public recordFailure(key: string, maxAttempts: number, windowMs = 5 * 60 * 1000): void {
    const now = Date.now();
    const bucket = this.buckets.get(key) ?? {failures: [], lockedUntil: 0};
    bucket.failures = bucket.failures.filter((ts) => now - ts < windowMs);
    bucket.failures.push(now);
    if (bucket.failures.length >= maxAttempts) {
      bucket.lockedUntil = now + windowMs;
    }
    this.buckets.set(key, bucket);
  }

  public clear(key: string): void {
    this.buckets.delete(key);
  }
}

export const authRateLimiter = new SlidingWindowRateLimiter();
