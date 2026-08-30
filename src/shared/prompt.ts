/**
 * Canonical prompt-domain model.
 *
 * This module is the single source of truth for the shapes exchanged between
 * the browser and `/api/optimize`. Both the server pipeline and the UI import
 * from here so the contract cannot drift.
 */

export const PROMPT_TYPES = ['text', 'image', 'video'] as const;
export type PromptType = (typeof PROMPT_TYPES)[number];

export const SCORE_KEYS = [
  'clarity',
  'specificity',
  'constraints',
  'context',
  'edge_safety',
  'efficiency',
] as const;
export type ScoreKey = (typeof SCORE_KEYS)[number];

export const FOCUS_AREAS = [
  'clarity',
  'guardrails',
  'structure',
  'reasoning',
  'creativity',
  'conversion',
] as const;
export type FocusArea = (typeof FOCUS_AREAS)[number];

export const USE_CASES = [
  'general-assistant',
  'customer-support',
  'research-analysis',
  'coding-agent',
  'marketing-copy',
  'image-generation',
  'video-generation',
] as const;
export type UseCase = (typeof USE_CASES)[number];

/** Maximum accepted prompt length, enforced on both sides of the wire. */
export const PROMPT_MIN_LENGTH = 10;
export const PROMPT_MAX_LENGTH = 8000;
/** Maximum length of any single free-text option (objective, constraints, …). */
export const OPTION_MAX_LENGTH = 500;
/** Maximum number of focus areas a caller may select. */
export const MAX_FOCUS_AREAS = 2;

/** Tuning knobs a caller may supply. Every field is optional and defaulted. */
export interface PromptOptions {
  useCase?: string;
  targetModel?: string;
  objective?: string;
  audience?: string;
  constraints?: string;
  outputFormat?: string;
  tone?: string;
  language?: string;
  focusAreas?: string[];
}

/** `PromptOptions` after defaulting — every field is present and trimmed. */
export type NormalizedOptions = Required<{
  [K in keyof PromptOptions]: NonNullable<PromptOptions[K]>;
}>;

export interface PromptAnalysis {
  scores: Record<ScoreKey, number>;
  overall: number;
  issues: string[];
  strengths: string[];
}

export interface PromptBlueprintItem {
  section: string;
  purpose: string;
}

export interface PromptTestCase {
  title: string;
  input: string;
  expectedBehavior: string;
}

export interface PromptInsights {
  verdict: string;
  summary: string;
  recommendations: string[];
  usageNotes: string[];
  idealFor: string[];
  watchOutFor: string[];
  promptBlueprint: PromptBlueprintItem[];
  testCases: PromptTestCase[];
}

/** Request body accepted by `POST /api/optimize`. */
export interface OptimizationRequest extends PromptOptions {
  prompt: string;
  type: PromptType;
}

/** Response body returned by `POST /api/optimize`. */
export interface OptimizationResult {
  original: PromptAnalysis & { prompt: string };
  optimized: PromptAnalysis & { prompt: string };
  insights: PromptInsights;
  context: {
    type: PromptType;
    useCase: string;
    targetModel: string;
    tone: string;
    language: string;
    focusAreas: string[];
  };
  delta: number;
}

export function isPromptType(value: unknown): value is PromptType {
  return PROMPT_TYPES.includes(value as PromptType);
}

export function isFocusArea(value: unknown): value is FocusArea {
  return FOCUS_AREAS.includes(value as FocusArea);
}
