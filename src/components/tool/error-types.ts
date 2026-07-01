export type ErrorKind = 'rate-limit' | 'timeout' | 'network' | 'api-key' | 'validation' | 'generic';

export interface StructuredError {
  kind: ErrorKind;
  message: string;
  retryable: boolean;
  retryAfterMs?: number;
  suggestion: string;
}

export function classifyError(message: string, status?: number): StructuredError {
  const lower = message.toLowerCase();

  if (status === 429 || lower.includes('rate limit')) {
    return {
      kind: 'rate-limit',
      message: 'Rate limit exceeded',
      retryable: true,
      retryAfterMs: 60_000,
      suggestion: 'You\'ve hit the usage limit. Wait a minute before trying again, or sign in for higher limits.',
    };
  }
  if (status === 504 || lower.includes('timed out') || lower.includes('timeout')) {
    return {
      kind: 'timeout',
      message: 'Request timed out',
      retryable: true,
      suggestion: 'The analysis took too long. Try a shorter prompt or try again in a moment.',
    };
  }
  if (status === 502 || lower.includes('could not reach') || lower.includes('network') || lower.includes('fetch')) {
    return {
      kind: 'network',
      message: 'Cannot reach the server',
      retryable: true,
      suggestion: 'Check your internet connection and try again.',
    };
  }
  if (status === 503 || lower.includes('api key') || lower.includes('not configured')) {
    return {
      kind: 'api-key',
      message: 'Service temporarily unavailable',
      retryable: false,
      suggestion: 'The AI service is temporarily unavailable. Please try again later.',
    };
  }
  if (status === 400 || lower.includes('too short') || lower.includes('validation')) {
    return {
      kind: 'validation',
      message: message,
      retryable: false,
      suggestion: 'Please check your prompt and try again. Prompts must be at least 10 characters.',
    };
  }

  return {
    kind: 'generic',
    message: message || 'Something went wrong',
    retryable: true,
    suggestion: 'An unexpected error occurred. Please try again.',
  };
}
