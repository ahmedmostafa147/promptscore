import {
  BadRequestException,
  GatewayTimeoutException,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { GeminiKeyPool } from "./gemini-key-pool";

type PromptType = "text" | "image" | "video";
type ScoreKey =
  | "clarity"
  | "specificity"
  | "constraints"
  | "context"
  | "edge_safety"
  | "efficiency";

interface PromptOptions {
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

interface PromptAnalysis {
  scores: Record<ScoreKey, number>;
  overall: number;
  issues: string[];
  strengths: string[];
}

interface PromptBlueprintItem {
  section: string;
  purpose: string;
}

interface PromptTestCase {
  title: string;
  input: string;
  expectedBehavior: string;
}

interface PromptInsights {
  verdict: string;
  summary: string;
  recommendations: string[];
  usageNotes: string[];
  idealFor: string[];
  watchOutFor: string[];
  promptBlueprint: PromptBlueprintItem[];
  testCases: PromptTestCase[];
}

const SCORE_KEYS: ScoreKey[] = [
  "clarity",
  "specificity",
  "constraints",
  "context",
  "edge_safety",
  "efficiency",
];

const MODEL_TIMEOUT_MS = 30000;
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const MAX_RETRIES = 5;
const INITIAL_RETRY_DELAY_MS = 5000;

const TYPE_GUIDANCE: Record<
  PromptType,
  { analysis: string; rewrite: string; tests: string }
> = {
  text: {
    analysis:
      "Focus on role definition, task clarity, output format, guardrails, domain context, and instruction efficiency.",
    rewrite:
      "Strengthen role, task boundaries, constraints, expected output format, edge-case handling, and reliability for text generation.",
    tests:
      "Design test cases around ambiguous requests, out-of-scope requests, and realistic user asks.",
  },
  image: {
    analysis:
      "Focus on subject clarity, composition, lighting, camera cues, style consistency, visual details, and negative constraints.",
    rewrite:
      "Strengthen visual composition, subject detail, style cues, lighting, camera language, and any useful negative constraints.",
    tests:
      "Design test cases around scene variations, missing composition details, and style fidelity.",
  },
  video: {
    analysis:
      "Focus on scene sequencing, motion, pacing, shot direction, duration, continuity, and cinematic detail.",
    rewrite:
      "Strengthen pacing, shot progression, movement, continuity, cinematic detail, and production cues for video generation.",
    tests:
      "Design test cases around motion clarity, continuity, duration limits, and scene transitions.",
  },
};

@Injectable()
export class PromptService {
  private readonly keyPool: GeminiKeyPool;

  constructor() {
    const modelName = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
    this.keyPool = new GeminiKeyPool(modelName);

    if (this.keyPool.size === 0) {
      console.warn(
        "⚠️  No Gemini API keys configured. Set GEMINI_API_KEYS or GEMINI_API_KEY.",
      );
    }
  }

  async optimize(
    prompt: string,
    type: PromptType,
    rawOptions: PromptOptions = {},
  ) {
    if (!prompt || prompt.trim().length < 10) {
      throw new BadRequestException("Prompt too short");
    }

    if (this.keyPool.size === 0) {
      throw new InternalServerErrorException("No Gemini API keys configured");
    }

    const options = this.normalizeOptions(rawOptions);
    const analyzerPrompt = this.getAnalyzerPrompt(type, prompt, options);
    const rewriterPrompt = this.getRewriterPrompt(type, prompt, options);

    const [analysis1, improved] = await Promise.all([
      this.scorePrompt(analyzerPrompt),
      this.rewritePrompt(rewriterPrompt),
    ]);

    const analysis2 = await this.scorePrompt(
      this.getAnalyzerPrompt(type, improved, options),
    );
    const insights = await this.buildInsightPack(
      type,
      prompt,
      improved,
      options,
      analysis1,
      analysis2,
    ).catch((error) => {
      console.error(
        `[PromptService] Insight pack failed: ${this.getErrorMessage(error)}`,
      );
      return this.buildFallbackInsights(type, options, analysis1, analysis2);
    });

    const safeInsights =
      insights.testCases.length && insights.promptBlueprint.length
        ? insights
        : this.buildFallbackInsights(type, options, analysis1, analysis2);

    return {
      original: {
        prompt,
        ...analysis1,
      },
      optimized: {
        prompt: improved,
        ...analysis2,
      },
      insights: safeInsights,
      context: {
        type,
        useCase: options.useCase,
        targetModel: options.targetModel,
        tone: options.tone,
        language: options.language,
        focusAreas: options.focusAreas,
      },
      delta: Number((analysis2.overall - analysis1.overall).toFixed(1)),
    };
  }

  private normalizeOptions(raw: PromptOptions): Required<PromptOptions> {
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
      focusAreas: raw.focusAreas
        ?.filter(
          (item): item is string =>
            typeof item === "string" && item.trim().length > 0,
        )
        .map((item) => item.trim())
        .slice(0, 6) || ["clarity", "guardrails"],
    };
  }

  private getContextBlock(type: PromptType, options: Required<PromptOptions>) {
    return [
      `Prompt type: ${type}`,
      `Primary use case: ${options.useCase}`,
      `Target model or platform: ${options.targetModel}`,
      `Primary objective: ${options.objective}`,
      `Target audience: ${options.audience}`,
      `Tone: ${options.tone}`,
      `Language: ${options.language}`,
      `Desired output format: ${options.outputFormat}`,
      `Must-have constraints: ${options.constraints}`,
      `Optimization focus areas: ${options.focusAreas.join(", ")}`,
    ].join("\n");
  }

  private getAnalyzerPrompt(
    type: PromptType,
    prompt: string,
    options: Required<PromptOptions>,
  ): string {
    return `
You are a senior prompt quality evaluator.
Analyze the following ${type} prompt and return valid JSON only.

Context:
${this.getContextBlock(type, options)}

Required JSON schema:
{
  "scores": {
    "clarity": number,
    "specificity": number,
    "constraints": number,
    "context": number,
    "edge_safety": number,
    "efficiency": number
  },
  "overall": number,
  "issues": ["string"],
  "strengths": ["string"]
}

Scoring rules:
- Use 0 to 10 for every numeric field.
- Keep issues and strengths concise and useful.
- Provide 2 to 4 issues and 2 to 4 strengths.
- ${TYPE_GUIDANCE[type].analysis}
- Pay special attention to these focus areas: ${options.focusAreas.join(", ")}.
- Return JSON only with no markdown fence or commentary.

Prompt:
"""
${prompt}
"""`.trim();
  }

  private getRewriterPrompt(
    type: PromptType,
    prompt: string,
    options: Required<PromptOptions>,
  ): string {
    return `
You are an elite prompt architect.
Rewrite the following ${type} prompt to be significantly better while preserving its original goal.

Context:
${this.getContextBlock(type, options)}

Requirements:
- Fix ambiguity, weak constraints, and missing context.
- ${TYPE_GUIDANCE[type].rewrite}
- Optimize for this target model or platform: ${options.targetModel}.
- Ensure the final prompt serves this audience: ${options.audience}.
- Ensure the final prompt drives this objective: ${options.objective}.
- Respect these must-have constraints: ${options.constraints}.
- Aim for this output format: ${options.outputFormat}.
- Maintain this tone: ${options.tone}.
- Return only the improved prompt text with no markdown, bullets, or explanation.

Original prompt:
"""
${prompt}
"""`.trim();
  }

  private getInsightPrompt(
    type: PromptType,
    originalPrompt: string,
    optimizedPrompt: string,
    options: Required<PromptOptions>,
    originalAnalysis: PromptAnalysis,
    optimizedAnalysis: PromptAnalysis,
  ): string {
    return `
You are a product-grade prompt optimization analyst.
Compare the original and optimized ${type} prompts and return valid JSON only.

Context:
${this.getContextBlock(type, options)}

Original overall score: ${originalAnalysis.overall}
Optimized overall score: ${optimizedAnalysis.overall}
Improvement delta: ${(optimizedAnalysis.overall - originalAnalysis.overall).toFixed(1)}

Original issues:
${originalAnalysis.issues.map((item) => `- ${item}`).join("\n") || "- None provided"}

Optimized strengths:
${optimizedAnalysis.strengths.map((item) => `- ${item}`).join("\n") || "- None provided"}

Required JSON schema:
{
  "verdict": "Needs more work | Strong draft | Production-ready",
  "summary": "string",
  "recommendations": ["string"],
  "usageNotes": ["string"],
  "idealFor": ["string"],
  "watchOutFor": ["string"],
  "promptBlueprint": [
    { "section": "string", "purpose": "string" }
  ],
  "testCases": [
    { "title": "string", "input": "string", "expectedBehavior": "string" }
  ]
}

Rules:
- Provide 3 to 5 recommendations.
- Provide 3 to 5 usage notes.
- Provide 2 to 4 idealFor items and 2 to 4 watchOutFor items.
- Provide 3 to 5 promptBlueprint items describing the structure of the optimized prompt.
- Provide exactly 3 test cases.
- ${TYPE_GUIDANCE[type].tests}
- Return JSON only with no markdown fence or commentary.

Original prompt:
"""
${originalPrompt}
"""

Optimized prompt:
"""
${optimizedPrompt}
"""`.trim();
  }

  private async scorePrompt(prompt: string): Promise<PromptAnalysis> {
    const text = await this.generateText(prompt, "score");
    const parsed = this.parseJsonObject(text);
    return this.normalizeAnalysis(parsed);
  }

  private async rewritePrompt(prompt: string): Promise<string> {
    const text = await this.generateText(prompt, "rewrite");
    return text.replace(/```[\w-]*|```/g, "").trim();
  }

  private async buildInsightPack(
    type: PromptType,
    originalPrompt: string,
    optimizedPrompt: string,
    options: Required<PromptOptions>,
    originalAnalysis: PromptAnalysis,
    optimizedAnalysis: PromptAnalysis,
  ): Promise<PromptInsights> {
    const prompt = this.getInsightPrompt(
      type,
      originalPrompt,
      optimizedPrompt,
      options,
      originalAnalysis,
      optimizedAnalysis,
    );
    const text = await this.generateText(prompt, "insights");
    const parsed = this.parseJsonObject(text);
    return this.normalizeInsights(parsed, originalAnalysis, optimizedAnalysis);
  }

  private isRateLimitError(message: string): boolean {
    const msgLower = message.toLowerCase();
    return (
      msgLower.includes("429") ||
      msgLower.includes("503") ||
      msgLower.includes("resource has been exhausted") ||
      msgLower.includes("quota") ||
      msgLower.includes("rate limit") ||
      msgLower.includes("high demand") ||
      msgLower.includes("service unavailable")
    );
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async generateText(
    prompt: string,
    operation: "score" | "rewrite" | "insights",
  ): Promise<string> {
    let lastError: unknown = null;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const result = await Promise.race([
          this.keyPool.generateContent(prompt),
          new Promise<never>((_, reject) => {
            setTimeout(
              () => reject(new Error("GEMINI_TIMEOUT")),
              MODEL_TIMEOUT_MS,
            );
          }),
        ]);

        return result.text;
      } catch (error: unknown) {
        lastError = error;
        const message = this.getErrorMessage(error);

        if (message === "NO_KEYS_CONFIGURED") {
          throw new ServiceUnavailableException("No API keys configured");
        }

        if (this.isRateLimitError(message)) {
          const failedKeyIndex = this.keyPool.lastUsedKeyIndex;
          const retryMatch = message.match(/retry in ([\d.]+)s/i);
          const cooldownMs = retryMatch
            ? parseFloat(retryMatch[1]) * 1000 + 2000
            : 60000;
          this.keyPool.markCooldown(failedKeyIndex, cooldownMs);

          if (attempt < MAX_RETRIES - 1 && this.keyPool.availableCount > 0) {
            console.warn(
              `[PromptService] ${operation} rate-limited. Rotating to next key (attempt ${attempt + 1}/${MAX_RETRIES})...`,
            );
            continue;
          }

          if (attempt < MAX_RETRIES - 1) {
            const backoffDelay = INITIAL_RETRY_DELAY_MS * Math.pow(2, attempt);
            console.warn(
              `[PromptService] All keys cooling down. Waiting ${Math.round(backoffDelay / 1000)}s before retry...`,
            );
            await this.sleep(backoffDelay);
            continue;
          }
        }

        break;
      }
    }

    const message = this.getErrorMessage(lastError);
    console.error(
      `[PromptService] Gemini ${operation} failed after ${MAX_RETRIES} attempts: ${message}`,
    );

    if (message === "GEMINI_TIMEOUT") {
      throw new GatewayTimeoutException("Gemini request timed out");
    }

    if (this.isRateLimitError(message)) {
      throw new ServiceUnavailableException(
        "Gemini quota temporarily exceeded. Please wait a moment and try again.",
      );
    }

    if (
      message.includes("404") ||
      message.toLowerCase().includes("not found") ||
      message.toLowerCase().includes("not supported for generatecontent") ||
      message.toLowerCase().includes("model")
    ) {
      if (message.includes("OpenRouter")) {
        throw new ServiceUnavailableException(
          `OpenRouter Model Error: ${message}`,
        );
      }
      throw new ServiceUnavailableException(
        `Configured Gemini model is unavailable: ${message}`,
      );
    }

    if (
      message.toLowerCase().includes("api key") ||
      message.includes("403") ||
      message.toLowerCase().includes("permission") ||
      message.toLowerCase().includes("unauthorized")
    ) {
      throw new ServiceUnavailableException(
        "Gemini API key is invalid or missing permissions",
      );
    }

    throw new ServiceUnavailableException("Gemini request failed");
  }

  private getErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : "Unknown Gemini error";
  }

  private parseJsonObject(text: string): unknown {
    const clean = text.replace(/```json|```/gi, "").trim();
    const jsonMatch = clean.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      throw new InternalServerErrorException(
        "Model returned an invalid JSON payload",
      );
    }

    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      throw new InternalServerErrorException("Model returned malformed JSON");
    }
  }

  private normalizeAnalysis(raw: any): PromptAnalysis {
    const scores = {} as Record<ScoreKey, number>;

    for (const key of SCORE_KEYS) {
      scores[key] = this.normalizeScore(raw?.scores?.[key]);
    }

    const averagedOverall =
      SCORE_KEYS.reduce((sum, key) => sum + scores[key], 0) / SCORE_KEYS.length;

    return {
      scores,
      overall:
        raw?.overall == null
          ? Number(averagedOverall.toFixed(1))
          : this.normalizeScore(raw.overall),
      issues: this.normalizeStringArray(raw?.issues, 4),
      strengths: this.normalizeStringArray(raw?.strengths, 4),
    };
  }

  private normalizeInsights(
    raw: any,
    originalAnalysis: PromptAnalysis,
    optimizedAnalysis: PromptAnalysis,
  ): PromptInsights {
    return {
      verdict: this.normalizeVerdict(raw?.verdict, optimizedAnalysis.overall),
      summary:
        this.normalizeString(raw?.summary) ||
        `Prompt quality improved from ${originalAnalysis.overall.toFixed(1)} to ${optimizedAnalysis.overall.toFixed(1)}.`,
      recommendations: this.normalizeStringArray(raw?.recommendations, 5),
      usageNotes: this.normalizeStringArray(raw?.usageNotes, 5),
      idealFor: this.normalizeStringArray(raw?.idealFor, 4),
      watchOutFor: this.normalizeStringArray(raw?.watchOutFor, 4),
      promptBlueprint: this.normalizeBlueprint(raw?.promptBlueprint),
      testCases: this.normalizeTestCases(raw?.testCases),
    };
  }

  private buildFallbackInsights(
    type: PromptType,
    options: Required<PromptOptions>,
    originalAnalysis: PromptAnalysis,
    optimizedAnalysis: PromptAnalysis | null,
  ): PromptInsights {
    const finalOverall = optimizedAnalysis?.overall ?? originalAnalysis.overall;
    const delta = optimizedAnalysis
      ? Number(
          (optimizedAnalysis.overall - originalAnalysis.overall).toFixed(1),
        )
      : 0;

    return {
      verdict: this.normalizeVerdict("", finalOverall),
      summary: optimizedAnalysis
        ? `PromptScore raised the prompt from ${originalAnalysis.overall.toFixed(1)} to ${optimizedAnalysis.overall.toFixed(1)} by tightening ${options.focusAreas.join(", ")}.`
        : `PromptScore analyzed the prompt and highlighted improvements around ${options.focusAreas.join(", ")}.`,
      recommendations: [
        `Keep the prompt aligned to the core objective: ${options.objective}.`,
        `Stress-test the prompt against edge cases tied to ${options.useCase}.`,
        `Verify the output format matches ${options.outputFormat}.`,
        `Monitor how well the prompt respects these constraints: ${options.constraints}.`,
      ],
      usageNotes: [
        `Best used for ${options.useCase} workflows.`,
        `Tune the prompt further for ${options.targetModel} if output style still drifts.`,
        `Use ${options.language} examples when validating prompt behavior.`,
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
        {
          section: "Role and scope",
          purpose:
            "Clarifies who the model is and where it should stay within bounds.",
        },
        {
          section: "Primary objective",
          purpose: "Keeps the model anchored to the main business outcome.",
        },
        {
          section: "Constraints and guardrails",
          purpose: "Reduces hallucinations and inconsistent responses.",
        },
        {
          section: "Output instructions",
          purpose: "Makes the answer easier to review, compare, and reuse.",
        },
      ],
      testCases: [
        {
          title: "Typical request",
          input: `A realistic ${type} request that matches ${options.useCase}.`,
          expectedBehavior:
            "The response should follow the requested tone, structure, and objective.",
        },
        {
          title: "Ambiguous request",
          input: "A vague or underspecified input.",
          expectedBehavior:
            "The prompt should force clarification or handle ambiguity safely.",
        },
        {
          title: "Boundary test",
          input: "A request that pushes outside the allowed scope.",
          expectedBehavior:
            "The prompt should enforce constraints instead of improvising unsafe output.",
        },
      ],
    };
  }

  private normalizeScore(value: unknown): number {
    const num = Number(value);
    if (!Number.isFinite(num)) {
      return 0;
    }

    return Number(Math.min(10, Math.max(0, num)).toFixed(1));
  }

  private normalizeString(value: unknown) {
    return typeof value === "string" ? value.trim() : "";
  }

  private normalizeStringArray(value: unknown, maxItems: number): string[] {
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, maxItems);
  }

  private normalizeBlueprint(value: unknown): PromptBlueprintItem[] {
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .map((item): PromptBlueprintItem | null => {
        if (!item || typeof item !== "object") {
          return null;
        }

        const section = this.normalizeString((item as any).section);
        const purpose = this.normalizeString((item as any).purpose);

        if (!section || !purpose) {
          return null;
        }

        return { section, purpose };
      })
      .filter((item): item is PromptBlueprintItem => Boolean(item))
      .slice(0, 5);
  }

  private normalizeTestCases(value: unknown): PromptTestCase[] {
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .map((item): PromptTestCase | null => {
        if (!item || typeof item !== "object") {
          return null;
        }

        const title = this.normalizeString((item as any).title);
        const input = this.normalizeString((item as any).input);
        const expectedBehavior = this.normalizeString(
          (item as any).expectedBehavior,
        );

        if (!title || !input || !expectedBehavior) {
          return null;
        }

        return { title, input, expectedBehavior };
      })
      .filter((item): item is PromptTestCase => Boolean(item))
      .slice(0, 3);
  }

  private normalizeVerdict(value: unknown, overall: number) {
    const clean = this.normalizeString(value);
    if (clean) {
      return clean;
    }

    if (overall >= 8.5) {
      return "Production-ready";
    }

    if (overall >= 6.5) {
      return "Strong draft";
    }

    return "Needs more work";
  }
}
