export type RateDecision =
  | { readonly allowed: true }
  | { readonly allowed: false; readonly retryAfterMs: number };

export interface RateLimiterOptions {
  readonly limit: number;
  readonly windowMs: number;
  readonly now?: () => number;
  /** 이 수를 넘으면 시간이 지난 기록을 지운다. */
  readonly maxKeys?: number;
}

export interface RateLimiter {
  /** 한 번 쓴 것으로 세고, 허용 여부를 돌려준다. */
  check(key: string): RateDecision;
  reset(key: string): void;
  size(): number;
}

export interface Cooldown {
  /** 다시 해도 될 때까지 남은 시간. 0이면 바로 해도 된다. */
  remainingMs(key: string): number;
  /** 지금부터 durationMs 동안 막는다. 이미 막혀 있었으면 새 시간으로 바꾼다. */
  start(key: string, durationMs: number): void;
}

/** 이름마다 '언제까지 쉬는지'만 기억한다. 쉬는 시간을 경우에 따라 다르게 줄 때 쓴다. */
export function createCooldown(now: () => number = Date.now): Cooldown {
  const until = new Map<string, number>();

  return {
    remainingMs(key) {
      const end = until.get(key);
      if (end === undefined) return 0;
      const remaining = end - now();
      if (remaining > 0) return remaining;
      until.delete(key);
      return 0;
    },
    start(key, durationMs) {
      until.set(key, now() + durationMs);
    },
  };
}

interface Bucket {
  readonly startedAt: number;
  readonly count: number;
}

const DEFAULT_MAX_KEYS = 1000;

/**
 * 메모리에만 두는 횟수 제한기.
 * 서버 인스턴스마다 따로 세므로 Vercel에서는 대략적인 보호만 한다.
 */
export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const { limit, windowMs } = options;
  const now = options.now ?? Date.now;
  const maxKeys = options.maxKeys ?? DEFAULT_MAX_KEYS;
  const buckets = new Map<string, Bucket>();

  const isExpired = (bucket: Bucket, at: number): boolean => at - bucket.startedAt >= windowMs;

  const prune = (at: number): void => {
    if (buckets.size < maxKeys) return;
    for (const [key, bucket] of buckets) {
      if (isExpired(bucket, at)) buckets.delete(key);
    }
  };

  return {
    check(key) {
      const at = now();
      prune(at);

      const current = buckets.get(key);
      if (!current || isExpired(current, at)) {
        buckets.set(key, { startedAt: at, count: 1 });
        return { allowed: true };
      }
      if (current.count < limit) {
        buckets.set(key, { ...current, count: current.count + 1 });
        return { allowed: true };
      }
      return { allowed: false, retryAfterMs: windowMs - (at - current.startedAt) };
    },
    reset(key) {
      buckets.delete(key);
    },
    size() {
      return buckets.size;
    },
  };
}
