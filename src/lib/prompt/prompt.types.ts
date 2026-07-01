export type PromptType = "text" | "image" | "video";

export type ScoreKey =
  | "clarity"
  | "specificity"
  | "constraints"
  | "context"
  | "edge_safety"
  | "efficiency";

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

export interface NormalizedOptions {
  useCase: string;
  targetModel: string;
  objective: string;
  audience: string;
  constraints: string;
  outputFormat: string;
  tone: string;
  language: string;
  focusAreas: string[];
}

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

export const SCORE_KEYS: ScoreKey[] = [
  "clarity",
  "specificity",
  "constraints",
  "context",
  "edge_safety",
  "efficiency",
];
