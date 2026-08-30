import { NextResponse } from 'next/server';
import { LlmError } from '@/server/llm';
import { JsonExtractionError } from '@/server/optimizer/json';

/** A validation failure attributable to the caller. */
export class BadRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BadRequestError';
  }
}

/** Maps an LLM failure onto the status that best describes it to the client. */
const STATUS_BY_LLM_CODE: Record<string, number> = {
  not_configured: 503,
  unauthorized: 503,
  timeout: 504,
  rate_limited: 429,
  content_blocked: 422,
};

/**
 * Converts any thrown value into a JSON error response.
 *
 * Internal failure details are logged but never returned — the client gets a
 * stable, non-revealing message.
 */
export function toErrorResponse(error: unknown): NextResponse {
  if (error instanceof BadRequestError) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (error instanceof JsonExtractionError) {
    console.error('[api] Model returned unparseable output:', error.message);
    return NextResponse.json({ error: messageForStatus(502) }, { status: 502 });
  }

  if (error instanceof LlmError) {
    const status = STATUS_BY_LLM_CODE[error.code] ?? 502;
    console.error(`[api] LLM failure (${error.code}):`, error.message);
    return NextResponse.json({ error: messageForStatus(status) }, { status });
  }

  console.error('[api] Unhandled failure:', error);
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}

function messageForStatus(status: number): string {
  switch (status) {
    case 503:
      return 'The analysis service is temporarily unavailable';
    case 504:
      return 'The analysis timed out';
    case 429:
      return 'The analysis service is rate limited';
    case 422:
      return 'The prompt was rejected by the safety filter';
    default:
      return 'The analysis service failed';
  }
}
