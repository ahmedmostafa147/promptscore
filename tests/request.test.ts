import { describe, expect, it } from 'vitest';
import { BadRequestError } from '@/server/http/api-error';
import { parseOptimizeRequest } from '@/server/optimizer/request';
import { OPTION_MAX_LENGTH, PROMPT_MAX_LENGTH } from '@/shared/prompt';

const validPrompt = 'Write a welcome email for new customers.';

describe('parseOptimizeRequest', () => {
  it('accepts a minimal valid body', () => {
    const parsed = parseOptimizeRequest({ prompt: validPrompt });
    expect(parsed.prompt).toBe(validPrompt);
    expect(parsed.type).toBe('text');
  });

  it.each([null, 'a string', ['a']])('rejects non-object body %s', (body) => {
    expect(() => parseOptimizeRequest(body)).toThrow(BadRequestError);
  });

  it('rejects prompts under the minimum length', () => {
    expect(() => parseOptimizeRequest({ prompt: 'hi' })).toThrow(BadRequestError);
  });

  it('rejects prompts over the maximum length', () => {
    expect(() => parseOptimizeRequest({ prompt: 'x'.repeat(PROMPT_MAX_LENGTH + 1) })).toThrow(
      BadRequestError,
    );
  });

  it('falls back to the text pipeline for an unknown type', () => {
    expect(parseOptimizeRequest({ prompt: validPrompt, type: 'audio' }).type).toBe('text');
  });

  it('keeps a known type', () => {
    expect(parseOptimizeRequest({ prompt: validPrompt, type: 'video' }).type).toBe('video');
  });

  it('drops unknown focus areas and de-duplicates the rest', () => {
    const parsed = parseOptimizeRequest({
      prompt: validPrompt,
      focusAreas: ['clarity', 'clarity', 'nonsense', 'structure', 'reasoning'],
    });
    expect(parsed.focusAreas).toEqual(['clarity', 'structure']);
  });

  it('truncates long option fields so token cost stays bounded', () => {
    const parsed = parseOptimizeRequest({
      prompt: validPrompt,
      objective: 'y'.repeat(OPTION_MAX_LENGTH + 500),
    });
    expect(parsed.objective).toHaveLength(OPTION_MAX_LENGTH);
  });

  it('omits blank option fields rather than sending empty strings', () => {
    const parsed = parseOptimizeRequest({ prompt: validPrompt, tone: '   ' });
    expect(parsed.tone).toBeUndefined();
  });
});
