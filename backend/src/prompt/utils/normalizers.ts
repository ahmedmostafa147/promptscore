import {
  PromptType,
  ScoreKey,
  PromptOptions,
  NormalizedOptions,
  PromptAnalysis,
  PromptInsights,
  PromptBlueprintItem,
  PromptTestCase,
  SCORE_KEYS,
} from "../prompt.types";

export function normalizeOptions(raw: PromptOptions): NormalizedOptions {
  const clean = (value?: string, fallback = "Not specified") =>
    value?.trim() ? value.trim() : fallback;

  return {
    useCase: clean(raw.useCase, "General assistant"),
    targetModel: clean(raw.targetModel, "General-purpose LLM"),
    objective: clean(raw.objective),
    audience: clean(raw.audience),
    constraints: clean(raw.constraints),
    outputFormat: clean(raw.outputFormat),
    tone: clean(raw.tone, "Professional"),
    language: clean(raw.language, "English"),
    focusAreas:
      raw.focusAreas
        ?.filter(
          (item): item is string =>
            typeof item === "string" && item.trim().length > 0,
        )
        .map((item) => item.trim())
        .slice(0, 6) || ["clarity", "guardrails"],
  };
}

export function normalizeAnalysis(raw: any): PromptAnalysis {
  const scores = {} as Record<ScoreKey, number>;
  for (const key of SCORE_KEYS) {
    scores[key] = normalizeScore(raw?.scores?.[key]);
  }

  const avg =
    SCORE_KEYS.reduce((sum, key) => sum + scores[key], 0) / SCORE_KEYS.length;

  return {
    scores,
    overall:
      raw?.overall == null
        ? Number(avg.toFixed(1))
        : normalizeScore(raw.overall),
    issues: normalizeStringArray(raw?.issues, 4),
    strengths: normalizeStringArray(raw?.strengths, 4),
  };
}

export function normalizeInsights(
  raw: any,
  originalAnalysis: PromptAnalysis,
  optimizedAnalysis: PromptAnalysis,
): PromptInsights {
  return {
    verdict: normalizeVerdict(raw?.verdict, optimizedAnalysis.overall),
    summary:
      normalizeString(raw?.summary) ||
      `Prompt quality improved from ${originalAnalysis.overall.toFixed(1)} to ${optimizedAnalysis.overall.toFixed(1)}.`,
    recommendations: normalizeStringArray(raw?.recommendations, 5),
    usageNotes: normalizeStringArray(raw?.usageNotes, 5),
    idealFor: normalizeStringArray(raw?.idealFor, 4),
    watchOutFor: normalizeStringArray(raw?.watchOutFor, 4),
    promptBlueprint: normalizeBlueprint(raw?.promptBlueprint),
    testCases: normalizeTestCases(raw?.testCases),
  };
}

export function buildFallbackInsights(
  type: PromptType,
  options: NormalizedOptions,
  original: PromptAnalysis,
  optimized: PromptAnalysis | null,
): PromptInsights {
  const finalOverall = optimized?.overall ?? original.overall;
  return {
    verdict: normalizeVerdict("", finalOverall),
    summary: optimized
      ? `PromptScore raised the prompt from ${original.overall.toFixed(1)} to ${optimized.overall.toFixed(1)} by tightening ${options.focusAreas.join(", ")}.`
      : `PromptScore analyzed the prompt and highlighted improvements around ${options.focusAreas.join(", ")}.`,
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
      "Missing real domain context or source data",
      "Output expectations that are still too broad",
    ],
    promptBlueprint: [
      { section: "Role and scope", purpose: "Clarifies who the model is and its bounds." },
      { section: "Primary objective", purpose: "Anchors the model to the main outcome." },
      { section: "Constraints", purpose: "Reduces hallucinations and inconsistency." },
      { section: "Output format", purpose: "Makes answers reviewable and reusable." },
    ],
    testCases: [
      { title: "Typical request", input: `A realistic ${type} request for ${options.useCase}.`, expectedBehavior: "Should follow tone, structure, and objective." },
      { title: "Ambiguous request", input: "A vague or underspecified input.", expectedBehavior: "Should clarify or handle ambiguity safely." },
      { title: "Boundary test", input: "A request outside allowed scope.", expectedBehavior: "Should enforce constraints gracefully." },
    ],
  };
}

// --- Primitive normalizers ---

function normalizeScore(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Number(Math.min(10, Math.max(0, num)).toFixed(1));
}

function normalizeString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeStringArray(value: unknown, maxItems: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, maxItems);
}

function normalizeVerdict(value: unknown, overall: number): string {
  const clean = normalizeString(value);
  if (clean) return clean;
  if (overall >= 8.0) return "Production-ready";
  if (overall >= 5.0) return "Strong draft";
  return "Needs more work";
}

function normalizeBlueprint(value: unknown): PromptBlueprintItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item): PromptBlueprintItem | null => {
      if (!item || typeof item !== "object") return null;
      const section = normalizeString((item as any).section);
      const purpose = normalizeString((item as any).purpose);
      return section && purpose ? { section, purpose } : null;
    })
    .filter((item): item is PromptBlueprintItem => Boolean(item))
    .slice(0, 5);
}

function normalizeTestCases(value: unknown): PromptTestCase[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item): PromptTestCase | null => {
      if (!item || typeof item !== "object") return null;
      const title = normalizeString((item as any).title);
      const input = normalizeString((item as any).input);
      const expectedBehavior = normalizeString((item as any).expectedBehavior);
      return title && input && expectedBehavior ? { title, input, expectedBehavior } : null;
    })
    .filter((item): item is PromptTestCase => Boolean(item))
    .slice(0, 3);
}
