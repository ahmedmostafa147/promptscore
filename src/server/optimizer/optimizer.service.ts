import { getLlmClient, type LlmClient } from '@/server/llm';
import {
  PROMPT_MIN_LENGTH,
  type NormalizedOptions,
  type OptimizationResult,
  type PromptAnalysis,
  type PromptInsights,
  type PromptOptions,
  type PromptType,
} from '@/shared/prompt';

import { extractJson } from './json';
import {
  buildFallbackInsights,
  insightsAreComplete,
  normalizeAnalysis,
  normalizeInsights,
  normalizeOptions,
} from './normalizers';
import { getAnalyzerSystemPrompt, getAnalyzerUserPrompt } from './prompts/analyzer.prompt';
import { getInsightsSystemPrompt, getInsightsUserPrompt } from './prompts/insights.prompt';
import { getRewriterSystemPrompt, getRewriterUserPrompt } from './prompts/rewriter.prompt';
import { withRetry } from './retry';

/** Per-stage sampling settings. Scoring is near-deterministic; rewriting is not. */
const CALL_CONFIG = {
  score: { temperature: 0.1, maxOutputTokens: 3072, json: true, timeoutMs: 25_000 },
  rewrite: { temperature: 0.6, maxOutputTokens: 4096, json: false, timeoutMs: 35_000 },
  insights: { temperature: 0.3, maxOutputTokens: 4096, json: true, timeoutMs: 30_000 },
} as const;

/**
 * Runs the four-call optimization pipeline:
 *   1. score the original prompt  ┐ in parallel
 *   2. rewrite the prompt         ┘
 *   3. score the rewrite
 *   4. derive comparative insights (falls back to a deterministic set on failure)
 */
export class OptimizerService {
  constructor(private readonly llm: LlmClient = getLlmClient()) {}

  async optimize(
    prompt: string,
    type: PromptType,
    rawOptions: PromptOptions = {},
  ): Promise<OptimizationResult> {
    if (prompt.trim().length < PROMPT_MIN_LENGTH) {
      throw new Error('Prompt too short');
    }

    const options = normalizeOptions(rawOptions);

    const [originalAnalysis, optimizedPrompt] = await Promise.all([
      this.score(type, prompt, options),
      this.rewrite(type, prompt, options),
    ]);

    const optimizedAnalysis = await this.score(type, optimizedPrompt, options);

    const insights = await this.insights(
      type, prompt, optimizedPrompt, options, originalAnalysis, optimizedAnalysis,
    );

    return {
      original: { prompt, ...originalAnalysis },
      optimized: { prompt: optimizedPrompt, ...optimizedAnalysis },
      insights,
      context: {
        type,
        useCase: options.useCase,
        targetModel: options.targetModel,
        tone: options.tone,
        language: options.language,
        focusAreas: options.focusAreas,
      },
      delta: Number((optimizedAnalysis.overall - originalAnalysis.overall).toFixed(1)),
    };
  }

  private async score(
    type: PromptType,
    prompt: string,
    options: NormalizedOptions,
  ): Promise<PromptAnalysis> {
    const text = await withRetry('score', () =>
      this.llm.complete(
        getAnalyzerSystemPrompt(),
        getAnalyzerUserPrompt(type, prompt, options),
        CALL_CONFIG.score,
      ),
    );

    return normalizeAnalysis(extractJson(text));
  }

  private async rewrite(
    type: PromptType,
    prompt: string,
    options: NormalizedOptions,
  ): Promise<string> {
    const text = await withRetry('rewrite', () =>
      this.llm.complete(
        getRewriterSystemPrompt(),
        getRewriterUserPrompt(type, prompt, options),
        CALL_CONFIG.rewrite,
      ),
    );

    // Models wrap the rewrite in a code fence despite being told not to.
    return text.replace(/```[\w-]*|```/g, '').trim();
  }

  /** Never throws: a failed or sparse insights call degrades to the fallback. */
  private async insights(
    type: PromptType,
    original: string,
    optimized: string,
    options: NormalizedOptions,
    originalAnalysis: PromptAnalysis,
    optimizedAnalysis: PromptAnalysis,
  ): Promise<PromptInsights> {
    const fallback = () =>
      buildFallbackInsights(type, options, originalAnalysis, optimizedAnalysis);

    try {
      const text = await withRetry('insights', () =>
        this.llm.complete(
          getInsightsSystemPrompt(),
          getInsightsUserPrompt(
            type, original, optimized, options, originalAnalysis, optimizedAnalysis,
          ),
          CALL_CONFIG.insights,
        ),
      );

      const insights = normalizeInsights(
        extractJson(text), originalAnalysis, optimizedAnalysis,
      );
      return insightsAreComplete(insights) ? insights : fallback();
    } catch (error) {
      console.error('[optimizer] insights failed, using fallback', error);
      return fallback();
    }
  }
}

let cached: OptimizerService | undefined;

export function getOptimizerService(): OptimizerService {
  cached ??= new OptimizerService();
  return cached;
}
