import { LlmError, codeForStatus } from './types';

/** Bytes of an upstream error body kept for logs. Enough to identify the cause. */
const ERROR_BODY_LIMIT = 200;

/**
 * POSTs JSON with a hard timeout and turns any non-2xx response into a typed
 * `LlmError`. Every provider goes through here so timeout and status handling
 * exist in exactly one place.
 */
export async function postJson(
  url: string,
  body: unknown,
  { headers = {}, timeoutMs, provider }: { headers?: Record<string, string>; timeoutMs: number; provider: string },
): Promise<unknown> {
  const signal = AbortSignal.timeout(timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    throw LlmError.from(error, `${provider} request failed`);
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new LlmError(
      codeForStatus(response.status),
      `${provider} HTTP ${response.status}: ${detail.slice(0, ERROR_BODY_LIMIT)}`,
    );
  }

  try {
    return await response.json();
  } catch {
    throw new LlmError('upstream_error', `${provider} returned a non-JSON body`);
  }
}
