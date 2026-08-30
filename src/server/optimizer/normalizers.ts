import {
  MAX_FOCUS_AREAS,
  SCORE_KEYS,
  type NormalizedOptions,
  type PromptAnalysis,
  type PromptBlueprintItem,
  type PromptInsights,
  type PromptOptions,
  type PromptTestCase,
  type PromptType,
  type ScoreKey,
} from '@/shared/prompt';

const NOT_SPECIFIED = 'Not specified';

const OPTION_DEFAULTS: NormalizedOptions = {
  useCase: 'General assistant',
  targetModel: 'General-purpose LLM',
  objective: NOT_SPECIFIED,
  audience: NOT_SPECIFIED,
  constraints: NOT_SPECIFIED,
  outputFormat: NOT_SPECIFIED,
  tone: 'Professional',
  language: 'English',
  focusAreas: ['clarity', 'guardrails'],
};

const MAX_ISSUES = 4;
const MAX_RECOMMENDATIONS = 5;
const MAX_BLUEPRINT_ITEMS = 5;
const MAX_TEST_CASES = 3;

export function normalizeOptions(raw: PromptOptions): NormalizedOptions {
  const focusAreas = toStringArray(raw.focusAreas, MAX_FOCUS_AREAS);

  return {
    useCase: text(raw.useCase) || OPTION_DEFAULTS.useCase,
    targetModel: text(raw.targetModel) || OPTION_DEFAULTS.targetModel,
    objective: text(raw.objective) || OPTION_DEFAULTS.objective,
    audience: text(raw.audience) || OPTION_DEFAULTS.audience,
    constraints: text(raw.constraints) || OPTION_DEFAULTS.constraints,
    outputFormat: text(raw.outputFormat) || OPTION_DEFAULTS.outputFormat,
    tone: text(raw.tone) || OPTION_DEFAULTS.tone,
    language: text(raw.language) || OPTION_DEFAULTS.language,
    focusAreas: focusAreas.length ? focusAreas : OPTION_DEFAULTS.focusAreas,
  };
}

/** Coerces arbitrary model output into a fully populated `PromptAnalysis`. */
export function normalizeAnalysis(raw: unknown): PromptAnalysis {
  const record = asRecord(raw);
  const rawScores = asRecord(record.scores);

  const scores = Object.fromEntries(
    SCORE_KEYS.map((key) => [key, clampScore(rawScores[key])]),
  ) as Record<ScoreKey, number>;

  const mean = SCORE_KEYS.reduce((sum, key) => sum + scores[key], 0) / SCORE_KEYS.length;

  return {
    scores,
    overall: record.overall == null ? round(mean) : clampScore(record.overall),
    issues: toStringArray(record.issues, MAX_ISSUES),
    strengths: toStringArray(record.strengths, MAX_ISSUES),
  };
}

/** Everything the single judgement call produces. */
export interface Judgement {
  original: PromptAnalysis;
  optimized: PromptAnalysis;
  insights: PromptInsights;
}

/**
 * Coerces the combined judgement payload into both analyses plus insights.
 *
 * The judge is asked for `issues`/`strengths` on the original only: the UI
 * never renders them for the rewrite, and `watchOutFor` already carries its
 * risks. They normalize to empty arrays, which every consumer already handles.
 */
export function normalizeJudgement(raw: unknown): Judgement {
  const record = asRecord(raw);
  const original = normalizeAnalysis(record.original);
  const optimized = normalizeAnalysis(record.rewrite);

  return { original, optimized, insights: normalizeInsights(record, original, optimized) };
}

export function normalizeInsights(
  raw: unknown,
  original: PromptAnalysis,
  optimized: PromptAnalysis,
): PromptInsights {
  const record = asRecord(raw);

  return {
    verdict: text(record.verdict) || verdictFor(optimized.overall),
    summary:
      text(record.summary) ||
      `Prompt quality improved from ${original.overall.toFixed(1)} to ${optimized.overall.toFixed(1)}.`,
    recommendations: toStringArray(record.recommendations, MAX_RECOMMENDATIONS),
    usageNotes: toStringArray(record.usageNotes, MAX_RECOMMENDATIONS),
    idealFor: toStringArray(record.idealFor, MAX_ISSUES),
    watchOutFor: toStringArray(record.watchOutFor, MAX_ISSUES),
    promptBlueprint: toObjectArray(
      record.promptBlueprint,
      MAX_BLUEPRINT_ITEMS,
      (item): PromptBlueprintItem | null => {
        const section = text(item.section);
        const purpose = text(item.purpose);
        return section && purpose ? { section, purpose } : null;
      },
    ),
    testCases: toObjectArray(record.testCases, MAX_TEST_CASES, (item): PromptTestCase | null => {
      const title = text(item.title);
      const input = text(item.input);
      const expectedBehavior = text(item.expectedBehavior);
      return title && input && expectedBehavior ? { title, input, expectedBehavior } : null;
    }),
  };
}

/**
 * Deterministic insights used when the insights model call fails or returns a
 * shape too sparse to render. Keeps the UI fully populated without a retry.
 */
export function buildFallbackInsights(
  type: PromptType,
  options: NormalizedOptions,
  original: PromptAnalysis,
  optimized: PromptAnalysis,
): PromptInsights {
  const focus = options.focusAreas.join(', ');

  return {
    verdict: verdictFor(optimized.overall),
    summary: `PromptScore raised the prompt from ${original.overall.toFixed(1)} to ${optimized.overall.toFixed(1)} by tightening ${focus}.`,
    recommendations: [
      `Align the prompt to the core objective: ${options.objective}.`,
      `Stress-test against edge cases tied to ${options.useCase}.`,
      `Verify the output format matches ${options.outputFormat}.`,
    ],
    usageNotes: [
      `Best used for ${options.useCase} workflows.`,
      `Tune further for ${options.targetModel} if output style drifts.`,
    ],
    idealFor: [
      `${options.useCase} flows that need more structure`,
      `Teams optimizing for ${options.targetModel}`,
    ],
    watchOutFor: [
      'Missing real domain context or source data',
      'Output expectations that are still too broad',
    ],
    promptBlueprint: [
      { section: 'Role and scope', purpose: 'Clarifies who the model is and its bounds.' },
      { section: 'Primary objective', purpose: 'Anchors the model to the main outcome.' },
      { section: 'Constraints', purpose: 'Reduces hallucinations and inconsistency.' },
      { section: 'Output format', purpose: 'Makes answers reviewable and reusable.' },
    ],
    testCases: [
      {
        title: 'Typical request',
        input: `A realistic ${type} request for ${options.useCase}.`,
        expectedBehavior: 'Should follow tone, structure, and objective.',
      },
      {
        title: 'Ambiguous request',
        input: 'A vague or underspecified input.',
        expectedBehavior: 'Should clarify or handle ambiguity safely.',
      },
      {
        title: 'Boundary test',
        input: 'A request outside allowed scope.',
        expectedBehavior: 'Should enforce constraints gracefully.',
      },
    ],
  };
}

/** True when insights are rich enough to render without the fallback. */
export function insightsAreComplete(insights: PromptInsights): boolean {
  return insights.testCases.length > 0 && insights.promptBlueprint.length > 0;
}

export function verdictFor(overall: number): string {
  if (overall >= 8) return 'Production-ready';
  if (overall >= 5) return 'Strong draft';
  return 'Needs more work';
}

// ── primitives ──

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function round(value: number): number {
  return Number(value.toFixed(1));
}

function clampScore(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return round(Math.min(10, Math.max(0, num)));
}

function toStringArray(value: unknown, limit: number): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(text).filter(Boolean).slice(0, limit);
}

function toObjectArray<T>(
  value: unknown,
  limit: number,
  map: (item: Record<string, unknown>) => T | null,
): T[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => map(asRecord(item)))
    .filter((item): item is T => item !== null)
    .slice(0, limit);
}
