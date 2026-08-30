/**
 * Fixed-window rate limiter backed by process memory.
 *
 * Scope caveat: state lives in one process, so behind multiple serverless
 * instances the effective limit is `LIMIT × instances`. That is still a hard
 * ceiling on abuse and needs no external store; swap in Redis here if the app
 * ever needs an exact global limit.
 */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  /** Seconds until the current window resets. */
  retryAfterSeconds: number;
}

interface Window {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 60_000;
const LIMIT = 8;
/** Bounds memory growth; oldest windows are dropped when the map gets large. */
const MAX_TRACKED_CLIENTS = 10_000;

const windows = new Map<string, Window>();

export function checkRateLimit(clientId: string, now = Date.now()): RateLimitResult {
  pruneExpired(now);

  const existing = windows.get(clientId);

  if (!existing || existing.resetAt <= now) {
    windows.set(clientId, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: LIMIT - 1, retryAfterSeconds: 0 };
  }

  existing.count++;
  const retryAfterSeconds = Math.ceil((existing.resetAt - now) / 1000);

  return {
    allowed: existing.count <= LIMIT,
    remaining: Math.max(0, LIMIT - existing.count),
    retryAfterSeconds,
  };
}

/**
 * Derives a rate-limit key from proxy headers.
 *
 * `x-forwarded-for` is only trustworthy when a proxy that overwrites it sits in
 * front of the app (Vercel, Cloudflare, most load balancers). Self-hosting
 * without such a proxy makes this key spoofable.
 */
export function clientIdFrom(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]!.trim();
  return headers.get('x-real-ip')?.trim() || 'unknown';
}

export const RATE_LIMIT = { limit: LIMIT, windowMs: WINDOW_MS } as const;

function pruneExpired(now: number): void {
  if (windows.size < MAX_TRACKED_CLIENTS) return;
  for (const [key, window] of windows) {
    if (window.resetAt <= now) windows.delete(key);
  }
  // Still full of live windows: drop the oldest to keep memory bounded.
  if (windows.size >= MAX_TRACKED_CLIENTS) {
    const oldest = windows.keys().next().value;
    if (oldest !== undefined) windows.delete(oldest);
  }
}

/** Test hook — clears all tracked windows. */
export function resetRateLimits(): void {
  windows.clear();
}
