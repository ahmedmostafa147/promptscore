import { describe, expect, it } from 'vitest';
import { SCORE_KEYS } from '@/shared/prompt';
import {
  buildFallbackInsights,
  insightsAreComplete,
  normalizeAnalysis,
  normalizeInsights,
  normalizeJudgement,
  normalizeOptions,
  verdictFor,
} from '@/server/optimizer/normalizers';

describe('normalizeOptions', () => {
  it('fills every field with a default', () => {
    const options = normalizeOptions({});
    expect(options.useCase).toBe('General assistant');
    expect(options.focusAreas).toEqual(['clarity', 'guardrails']);
  });

  it('trims supplied values and caps focus areas at two', () => {
    const options = normalizeOptions({
      objective: '  ship faster  ',
      focusAreas: ['clarity', 'structure', 'reasoning'],
    });
    expect(options.objective).toBe('ship faster');
    expect(options.focusAreas).toEqual(['clarity', 'structure']);
  });

  it('ignores blank and non-string focus areas', () => {
    const options = normalizeOptions({ focusAreas: ['  ', 42 as unknown as string] });
    expect(options.focusAreas).toEqual(['clarity', 'guardrails']);
  });
});

describe('normalizeAnalysis', () => {
  it('produces every score key even from an empty payload', () => {
    const analysis = normalizeAnalysis({});
    expect(Object.keys(analysis.scores).sort()).toEqual([...SCORE_KEYS].sort());
    expect(analysis.overall).toBe(0);
  });

  it('clamps out-of-range scores into 0..10', () => {
    const analysis = normalizeAnalysis({ scores: { clarity: 99, specificity: -4 } });
    expect(analysis.scores.clarity).toBe(10);
    expect(analysis.scores.specificity).toBe(0);
  });

  it('derives overall from the mean when the model omits it', () => {
    const analysis = normalizeAnalysis({
      scores: Object.fromEntries(SCORE_KEYS.map((key) => [key, 6])),
    });
    expect(analysis.overall).toBe(6);
  });

  it('treats non-numeric scores as zero', () => {
    expect(normalizeAnalysis({ scores: { clarity: 'high' } }).scores.clarity).toBe(0);
  });

  it('keeps at most four issues and drops empty ones', () => {
    const analysis = normalizeAnalysis({ issues: ['a', '', 'b', 'c', 'd', 'e'] });
    expect(analysis.issues).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('normalizeInsights', () => {
  const original = normalizeAnalysis({ overall: 4 });
  const optimized = normalizeAnalysis({ overall: 8.4 });

  it('falls back to a derived verdict and summary', () => {
    const insights = normalizeInsights({}, original, optimized);
    expect(insights.verdict).toBe('Production-ready');
    expect(insights.summary).toContain('4.0');
    expect(insights.summary).toContain('8.4');
  });

  it('drops blueprint items missing a purpose', () => {
    const insights = normalizeInsights(
      { promptBlueprint: [{ section: 'Role' }, { section: 'Task', purpose: 'why' }] },
      original,
      optimized,
    );
    expect(insights.promptBlueprint).toEqual([{ section: 'Task', purpose: 'why' }]);
  });

  it('drops test cases missing any field', () => {
    const insights = normalizeInsights(
      { testCases: [{ title: 'a', input: 'b' }] },
      original,
      optimized,
    );
    expect(insights.testCases).toEqual([]);
  });
});

describe('verdictFor', () => {
  it.each([
    [9, 'Production-ready'],
    [8, 'Production-ready'],
    [6, 'Strong draft'],
    [5, 'Strong draft'],
    [4.9, 'Needs more work'],
  ])('maps %s to %s', (score, expected) => {
    expect(verdictFor(score)).toBe(expected);
  });
});

describe('buildFallbackInsights', () => {
  it('is always complete enough to render', () => {
    const analysis = normalizeAnalysis({ overall: 5 });
    const insights = buildFallbackInsights('text', normalizeOptions({}), analysis, analysis);
    expect(insightsAreComplete(insights)).toBe(true);
  });
});

describe('normalizeJudgement', () => {
  const payload = {
    original: {
      scores: { clarity: 6, specificity: 3, constraints: 2, context: 4, edge_safety: 3, efficiency: 7 },
      overall: 4.2,
      issues: ['no length given', 'no audience', 'no constraints'],
      strengths: ['clear goal', 'short', 'easy to edit'],
    },
    rewrite: {
      scores: { clarity: 9, specificity: 8, constraints: 9, context: 7, edge_safety: 7, efficiency: 5 },
      overall: 7.5,
    },
    verdict: 'Strong draft',
    summary: 'Structure improved; efficiency regressed.',
    recommendations: ['name the product'],
    promptBlueprint: [{ section: 'Role', purpose: 'bounds the model' }],
    testCases: [{ title: 'typical', input: 'a request', expectedBehavior: 'follows format' }],
  };

  it('splits the payload into both analyses and insights', () => {
    const { original, optimized, insights } = normalizeJudgement(payload);
    expect(original.overall).toBe(4.2);
    expect(optimized.overall).toBe(7.5);
    expect(insights.verdict).toBe('Strong draft');
  });

  it('keeps issues and strengths on the original only', () => {
    const { original, optimized } = normalizeJudgement(payload);
    expect(original.issues).toHaveLength(3);
    expect(optimized.issues).toEqual([]);
    expect(optimized.strengths).toEqual([]);
  });

  it('preserves a dimension that regressed rather than clamping it upward', () => {
    const { original, optimized } = normalizeJudgement(payload);
    expect(optimized.scores.efficiency).toBeLessThan(original.scores.efficiency);
  });

  it('survives an empty payload with a renderable shape', () => {
    const { original, optimized, insights } = normalizeJudgement({});
    expect(original.overall).toBe(0);
    expect(optimized.overall).toBe(0);
    expect(insights.verdict).toBe('Needs more work');
  });
});
