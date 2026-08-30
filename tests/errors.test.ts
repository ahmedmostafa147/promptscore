import { describe, expect, it } from 'vitest';
import { classifyError } from '@/features/prompt-optimizer/lib/errors';

describe('classifyError', () => {
  it('maps 429 to a retryable rate limit with a stamped deadline', () => {
    const error = classifyError(429, 'Too many requests', 30, 1_000_000);
    expect(error).toMatchObject({ kind: 'rate-limit', retryable: true, retryAt: 1_030_000 });
  });

  it('defaults the rate-limit wait when the server sends no Retry-After', () => {
    expect(classifyError(429, 'Too many requests', undefined, 0).retryAt).toBe(60_000);
  });

  it('maps 504 to a retryable timeout', () => {
    expect(classifyError(504, 'gateway timeout')).toMatchObject({
      kind: 'timeout',
      retryable: true,
    });
  });

  it('keeps the server detail for validation failures', () => {
    expect(classifyError(400, 'Prompt must be at least 10 characters')).toMatchObject({
      kind: 'validation',
      retryable: false,
      detail: 'Prompt must be at least 10 characters',
    });
  });

  it('treats 503 as non-retryable unavailability', () => {
    expect(classifyError(503, 'unavailable')).toMatchObject({
      kind: 'unavailable',
      retryable: false,
    });
  });

  it('treats a missing status as a network failure', () => {
    expect(classifyError(undefined, 'network error')).toMatchObject({ kind: 'network' });
  });

  it('falls back to generic for unexpected statuses', () => {
    expect(classifyError(418, "I'm a teapot")).toMatchObject({ kind: 'generic' });
  });
});
