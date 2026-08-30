import { createHash } from 'node:crypto';

import type { NormalizedOptions, PromptType } from '@/shared/prompt';

/**
 * Result cache for the optimization pipeline.
 *
 * Two distinct savings, both real on a public demo where people paste the same
 * example prompt:
 *   - repeat requests return the stored result and make zero LLM calls;
 *   - concurrent identical requests share one in-flight run instead of each
 *     paying for its own.
 *
 * Scope caveat, same as the rate limiter: this lives in one process, so each
 * serverless instance keeps its own cache. That reduces cost without
 * guaranteeing a global hit rate. Swap the Map for Redis here if that matters.
 */

const TTL_MS = 60 * 60 * 1000;
const MAX_ENTRIES = 200;

interface Entry<T> {
  value: T;
  expiresAt: number;
}

const entries = new Map<string, Entry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

/**
 * Builds a key from every input that can change the result. Options are
 * normalized first, so two requests that default to the same thing collide
 * on purpose.
 */
export function cacheKey(
  prompt: string,
  type: PromptType,
  options: NormalizedOptions,
): string {
  const payload = JSON.stringify({
    prompt: prompt.trim(),
    type,
    ...options,
    focusAreas: [...options.focusAreas].sort(),
  });

  return createHash('sha256').update(payload).digest('hex');
}

/**
 * Returns the cached value, joins an identical run already in flight, or runs
 * `compute` and stores it. A rejected `compute` is never cached.
 */
export async function withCache<T>(key: string, compute: () => Promise<T>): Promise<T> {
  const hit = read<T>(key);
  if (hit !== undefined) return hit;

  const pending = inFlight.get(key) as Promise<T> | undefined;
  if (pending) return pending;

  const run = compute()
    .then((value) => {
      write(key, value);
      return value;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, run);
  return run;
}

function read<T>(key: string): T | undefined {
  const entry = entries.get(key);
  if (!entry) return undefined;

  if (entry.expiresAt <= Date.now()) {
    entries.delete(key);
    return undefined;
  }

  // Re-insert so the eviction order below behaves as least-recently-used.
  entries.delete(key);
  entries.set(key, entry);
  return entry.value as T;
}

function write(key: string, value: unknown): void {
  entries.set(key, { value, expiresAt: Date.now() + TTL_MS });

  while (entries.size > MAX_ENTRIES) {
    const oldest = entries.keys().next().value;
    if (oldest === undefined) break;
    entries.delete(oldest);
  }
}

/** Test hook — empties the cache and any tracked in-flight runs. */
export function resetCache(): void {
  entries.clear();
  inFlight.clear();
}

/** Test hook — current number of stored entries. */
export function cacheSize(): number {
  return entries.size;
}
