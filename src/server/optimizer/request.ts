import { BadRequestError } from '@/server/http/api-error';
import {
  MAX_FOCUS_AREAS,
  OPTION_MAX_LENGTH,
  PROMPT_MAX_LENGTH,
  PROMPT_MIN_LENGTH,
  isFocusArea,
  isPromptType,
  type OptimizationRequest,
} from '@/shared/prompt';

/** Free-text option fields, all optional and length-capped. */
const OPTION_FIELDS = [
  'useCase',
  'targetModel',
  'objective',
  'audience',
  'constraints',
  'outputFormat',
  'tone',
  'language',
] as const;

/**
 * Validates an untrusted request body into an `OptimizationRequest`.
 *
 * Every field is length-bounded before it can reach a prompt template — an
 * unbounded string here becomes unbounded tokens billed to the account.
 */
export function parseOptimizeRequest(body: unknown): OptimizationRequest {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new BadRequestError('Request body must be a JSON object');
  }

  const raw = body as Record<string, unknown>;
  const prompt = typeof raw.prompt === 'string' ? raw.prompt.trim() : '';

  if (prompt.length < PROMPT_MIN_LENGTH) {
    throw new BadRequestError(`Prompt must be at least ${PROMPT_MIN_LENGTH} characters`);
  }
  if (prompt.length > PROMPT_MAX_LENGTH) {
    throw new BadRequestError(`Prompt must be at most ${PROMPT_MAX_LENGTH} characters`);
  }

  const request: OptimizationRequest = {
    prompt,
    // Anything unrecognised degrades to the text pipeline rather than erroring.
    type: isPromptType(raw.type) ? raw.type : 'text',
    focusAreas: Array.isArray(raw.focusAreas)
      ? [...new Set(raw.focusAreas.filter(isFocusArea))].slice(0, MAX_FOCUS_AREAS)
      : [],
  };

  for (const field of OPTION_FIELDS) {
    const value = raw[field];
    if (typeof value === 'string' && value.trim()) {
      request[field] = value.trim().slice(0, OPTION_MAX_LENGTH);
    }
  }

  return request;
}
