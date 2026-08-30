/** Why an LLM call failed. Callers branch on this instead of matching message text. */
export type LlmErrorCode =
  | 'not_configured'
  | 'timeout'
  | 'rate_limited'
  | 'unauthorized'
  | 'content_blocked'
  | 'empty_response'
  | 'upstream_error';

/** A retryable failure is one where an identical retry could plausibly succeed. */
const RETRYABLE: ReadonlySet<LlmErrorCode> = new Set<LlmErrorCode>([
  'timeout',
  'rate_limited',
  'empty_response',
  'upstream_error',
]);

export class LlmError extends Error {
  readonly code: LlmErrorCode;
  readonly retryable: boolean;

  constructor(code: LlmErrorCode, message: string) {
    super(message);
    this.name = 'LlmError';
    this.code = code;
    this.retryable = RETRYABLE.has(code);
  }

  /** Wraps anything thrown by `fetch`/JSON parsing into a typed error. */
  static from(error: unknown, fallbackMessage: string): LlmError {
    if (error instanceof LlmError) return error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      return new LlmError('timeout', fallbackMessage);
    }
    const message = error instanceof Error ? error.message : fallbackMessage;
    return new LlmError('upstream_error', message);
  }
}

/** Maps an HTTP status from any provider onto a domain error code. */
export function codeForStatus(status: number): LlmErrorCode {
  if (status === 401 || status === 403) return 'unauthorized';
  if (status === 429) return 'rate_limited';
  return 'upstream_error';
}

export interface LlmRequest {
  system: string;
  user: string;
  temperature: number;
  maxOutputTokens: number;
  /** Ask the provider to constrain output to a JSON object. */
  json: boolean;
  timeoutMs: number;
}

export interface LlmProvider {
  readonly name: string;
  /** False when the provider has no API key; the chain skips it silently. */
  readonly isConfigured: boolean;
  complete(request: LlmRequest): Promise<string>;
}
