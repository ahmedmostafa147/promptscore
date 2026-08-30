import { beforeEach, describe, expect, it } from 'vitest';
import { RATE_LIMIT, checkRateLimit, clientIdFrom, resetRateLimits } from '@/server/http/rate-limit';

describe('checkRateLimit', () => {
  beforeEach(resetRateLimits);

  it('allows requests up to the limit', () => {
    for (let i = 0; i < RATE_LIMIT.limit; i++) {
      expect(checkRateLimit('client-a').allowed).toBe(true);
    }
  });

  it('blocks the request after the limit', () => {
    for (let i = 0; i < RATE_LIMIT.limit; i++) checkRateLimit('client-a');
    const blocked = checkRateLimit('client-a');
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('tracks clients independently', () => {
    for (let i = 0; i < RATE_LIMIT.limit; i++) checkRateLimit('client-a');
    expect(checkRateLimit('client-b').allowed).toBe(true);
  });

  it('starts a fresh window once the previous one expires', () => {
    const start = 1_000_000;
    for (let i = 0; i < RATE_LIMIT.limit; i++) checkRateLimit('client-a', start);
    expect(checkRateLimit('client-a', start).allowed).toBe(false);
    expect(checkRateLimit('client-a', start + RATE_LIMIT.windowMs + 1).allowed).toBe(true);
  });
});

describe('clientIdFrom', () => {
  it('uses the first entry of x-forwarded-for', () => {
    const headers = new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' });
    expect(clientIdFrom(headers)).toBe('203.0.113.7');
  });

  it('falls back to x-real-ip', () => {
    expect(clientIdFrom(new Headers({ 'x-real-ip': '198.51.100.4' }))).toBe('198.51.100.4');
  });

  it('returns a stable placeholder when no header is present', () => {
    expect(clientIdFrom(new Headers())).toBe('unknown');
  });
});
