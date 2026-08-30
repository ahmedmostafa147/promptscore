import { getLlmClient, type LlmClient } from '@/server/llm';
import {
  PROMPT_MIN_LENGTH,
  type NormalizedOptions,
  type OptimizationResult,
  type PromptOptions,
  type PromptType,
} from '@/shared/prompt';

import { cacheKey, withCache } from './cache';
import { extractJson } from './json';
import {
  buildFallbackInsights,
  insightsAreComplete,
  normalizeJudgement,
  normalizeOptions,
  type Judgement,
} from './normalizers';
import { getJudgeSystemPrompt, getJudgeUserPrompt } from './prompts/judge.prompt';
import { getRewriterSystemPrompt, getRewriterUserPrompt } from './prompts/rewriter.prompt';
import { withRetry } from './retry';

/**
 * Per-stage sampling settings. Rewriting is generative; judging is not.
 * The judge emits both score sets plus every insight field, so it needs a
 * larger output budget than either of the calls it replaced.
 */
const CALL_CONFIG = {
  rewrite: { temperature: 0.6, maxOutputTokens: 4096, json: false, timeoutMs: 35_000 },
  judge: { temperature: 0.1, maxOutputTokens: 6144, json: true, timeoutMs: 40_000 },
} as const;

/**
 * Runs the two-call optimization pipeline:
 *   1. rewrite the prompt
 *   2. score original and rewrite together, and derive comparative insights
 *
 * Scoring both prompts in one call is what makes their scores comparable:
 * two independent absolute scorings drift, and measurably favoured the rewrite
 * on every dimension regardless of the rubric.
 */
export class OptimizerService {
  constructor(private readonly llm: LlmClient = getLlmClient()) {}

  async optimize(
    prompt: string,
    type: PromptType,
    rawOptions: PromptOptions = {},
  ): Promise<OptimizationResult> {
    const trimmed = prompt.trim();
    if (trimmed.length < PROMPT_MIN_LENGTH) {
      throw new Error('Prompt too short');
    }

    const options = normalizeOptions(rawOptions);

    return withCache(cacheKey(trimmed, type, options), () =>
      this.run(trimmed, type, options),
    );
  }

  private async run(
    prompt: string,
    type: PromptType,
    options: NormalizedOptions,
  ): Promise<OptimizationResult> {
    const optimizedPrompt = await this.rewrite(type, prompt, options);
    const { original, optimized, insights } = await this.judge(
      type,
      prompt,
      optimizedPrompt,
      options,
    );

    return {
      original: { prompt, ...original },
      optimized: { prompt: optimizedPrompt, ...optimized },
      insights: insightsAreComplete(insights)
        ? insights
        : buildFallbackInsights(type, options, original, optimized),
      context: {
        type,
        useCase: options.useCase,
        targetModel: options.targetModel,
        tone: options.tone,
        language: options.language,
        focusAreas: options.focusAreas,
      },
      delta: Number((optimized.overall - original.overall).toFixed(1)),
    };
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

  private async judge(
    type: PromptType,
    original: string,
    rewritten: string,
    options: NormalizedOptions,
  ): Promise<Judgement> {
    const text = await withRetry('judge', () =>
      this.llm.complete(
        getJudgeSystemPrompt(),
        getJudgeUserPrompt(type, original, rewritten, options),
        CALL_CONFIG.judge,
      ),
    );

    return normalizeJudgement(extractJson(text));
  }
}

let cached: OptimizerService | undefined;

export function getOptimizerService(): OptimizerService {
  cached ??= new OptimizerService();
  return cached;
}
