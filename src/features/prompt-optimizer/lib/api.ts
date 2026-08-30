import type { OptimizationResult } from '@/shared/prompt';
import { classifyError, type ClassifiedError } from './errors';
import type { OptimizerForm } from './types';

export class OptimizeError extends Error {
  constructor(readonly classified: ClassifiedError) {
    super(classified.kind);
    this.name = 'OptimizeError';
  }
}

/**
 * Calls `POST /api/optimize` and converts any failure — HTTP, network, or
 * malformed body — into a single `OptimizeError` the UI can render.
 */
export async function optimizePrompt(
  form: OptimizerForm,
  signal?: AbortSignal,
): Promise<OptimizationResult> {
  let response: Response;
  try {
    response = await fetch('/api/optimize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new OptimizeError(classifyError(undefined, 'network error'));
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message = errorMessageOf(payload);
    const retryAfter = Number(response.headers.get('Retry-After')) || undefined;
    throw new OptimizeError(classifyError(response.status, message, retryAfter));
  }

  if (!isOptimizationResult(payload)) {
    throw new OptimizeError(classifyError(502, 'malformed response'));
  }

  return payload;
}

function errorMessageOf(payload: unknown): string {
  if (payload && typeof payload === 'object' && 'error' in payload) {
    const { error } = payload as { error: unknown };
    if (typeof error === 'string') return error;
  }
  return 'request failed';
}

/** Guards the response before it reaches components that index into it. */
function isOptimizationResult(value: unknown): value is OptimizationResult {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<OptimizationResult>;
  return (
    typeof candidate.delta === 'number' &&
    typeof candidate.original?.prompt === 'string' &&
    typeof candidate.optimized?.prompt === 'string' &&
    Array.isArray(candidate.insights?.testCases)
  );
}
