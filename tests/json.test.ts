import { describe, expect, it } from 'vitest';
import { JsonExtractionError, extractJson } from '@/server/optimizer/json';

describe('extractJson', () => {
  it('parses a plain JSON object', () => {
    expect(extractJson('{"overall": 7.5}')).toEqual({ overall: 7.5 });
  });

  it('unwraps markdown code fences', () => {
    expect(extractJson('```json\n{"a": 1}\n```')).toEqual({ a: 1 });
  });

  it('drops reasoning blocks that precede the object', () => {
    expect(extractJson('<think>weighing options</think>{"a": 1}')).toEqual({ a: 1 });
  });

  it('ignores prose surrounding the object', () => {
    expect(extractJson('Here you go:\n{"a": 1}\nHope that helps.')).toEqual({ a: 1 });
  });

  it('repairs trailing commas', () => {
    expect(extractJson('{"a": 1, "b": [1, 2,],}')).toEqual({ a: 1, b: [1, 2] });
  });

  it('preserves apostrophes inside string values', () => {
    const parsed = extractJson(`{"issue": "the model's tone is off"}`) as { issue: string };
    expect(parsed.issue).toBe("the model's tone is off");
  });

  it('is not confused by braces inside string values', () => {
    const parsed = extractJson('{"tip": "use {placeholders}", "n": 2}') as { tip: string; n: number };
    expect(parsed).toEqual({ tip: 'use {placeholders}', n: 2 });
  });

  it('escapes raw newlines inside strings', () => {
    const parsed = extractJson('{"summary": "line one\nline two"}') as { summary: string };
    expect(parsed.summary).toBe('line one\nline two');
  });

  it('throws when there is no object at all', () => {
    expect(() => extractJson('sorry, I cannot help')).toThrow(JsonExtractionError);
  });
});
