/**
 * Error taxonomy for the optimizer UI.
 *
 * `classifyError` deliberately returns only a kind and retry metadata — all
 * user-facing copy is looked up from the message catalogue by the component,
 * so no English strings live in this module.
 */
export type ErrorKind = 'rate-limit' | 'timeout' | 'network' | 'unavailable' | 'validation' | 'generic';

export interface ClassifiedError {
  kind: ErrorKind;
  retryable: boolean;
  /** Absolute epoch ms at which a retry is allowed; drives the countdown. */
  retryAt?: number;
  /** Server-supplied detail, shown only for validation errors. */
  detail?: string;
}

const DEFAULT_RATE_LIMIT_WAIT_MS = 60_000;

export function classifyError(
  status: number | undefined,
  message: string,
  retryAfterSeconds?: number,
  now: number = Date.now(),
): ClassifiedError {
  const text = message.toLowerCase();

  if (status === 429 || text.includes('too many requests') || text.includes('rate limit')) {
    return {
      kind: 'rate-limit',
      retryable: true,
      retryAt: now + (retryAfterSeconds ? retryAfterSeconds * 1000 : DEFAULT_RATE_LIMIT_WAIT_MS),
    };
  }
  if (status === 504 || text.includes('timed out') || text.includes('timeout')) {
    return { kind: 'timeout', retryable: true };
  }
  if (status === 400 || status === 422) {
    return { kind: 'validation', retryable: false, detail: message };
  }
  if (status === 503) {
    return { kind: 'unavailable', retryable: false };
  }
  if (status === undefined || status === 502) {
    return { kind: 'network', retryable: true };
  }

  return { kind: 'generic', retryable: true };
}
