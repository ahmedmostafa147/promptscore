import { LlmError } from '@/server/llm';

const MAX_ATTEMPTS = 3;
const BASE_DELAY_MS = 500;
/** Rate limits need a longer cool-off than transient upstream errors. */
const RATE_LIMIT_DELAY_MS = 2_000;

/**
 * Retries `operation` while the thrown `LlmError` is retryable, backing off
 * exponentially. Non-retryable failures (bad key, blocked content) propagate
 * immediately rather than burning the attempt budget.
 */
export async function withRetry<T>(label: string, operation: () => Promise<T>): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      const retryable = error instanceof LlmError ? error.retryable : false;
      if (!retryable || attempt === MAX_ATTEMPTS) break;

      const base = error instanceof LlmError && error.code === 'rate_limited'
        ? RATE_LIMIT_DELAY_MS
        : BASE_DELAY_MS;
      const delay = base * 2 ** (attempt - 1);

      console.warn(`[optimizer] ${label} attempt ${attempt}/${MAX_ATTEMPTS} failed, retrying in ${delay}ms`);
      await sleep(delay);
    }
  }

  throw lastError;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
