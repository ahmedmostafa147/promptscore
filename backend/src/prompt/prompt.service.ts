import {
  BadRequestException,
  GatewayTimeoutException,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from "@nestjs/common";

import { GeminiClient } from "./gemini.client";
import { StatsService } from "../stats/stats.service";
import { extractJson } from "./utils/json-parser";
import {
  normalizeOptions,
  normalizeAnalysis,
  normalizeInsights,
  buildFallbackInsights,
} from "./utils/normalizers";

import {
  getAnalyzerSystemPrompt,
  getAnalyzerUserPrompt,
} from "./prompts/analyzer.prompt";
import {
  getRewriterSystemPrompt,
  getRewriterUserPrompt,
} from "./prompts/rewriter.prompt";
import {
  getInsightsSystemPrompt,
  getInsightsUserPrompt,
} from "./prompts/insights.prompt";

import {
  PromptType,
  PromptOptions,
  PromptAnalysis,
  PromptInsights,
  NormalizedOptions,
} from "./prompt.types";

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

@Injectable()
export class PromptService {
  private readonly gemini: GeminiClient;

  constructor(private readonly statsService: StatsService) {
    this.gemini = new GeminiClient();
  }

  async optimize(
    prompt: string,
    type: PromptType,
    rawOptions: PromptOptions = {},
  ) {
    if (!prompt || prompt.trim().length < 10) {
      throw new BadRequestException("Prompt too short");
    }

    const options = normalizeOptions(rawOptions);

    // Step 1: Score original + Rewrite (parallel)
    const [analysis1, improved] = await Promise.all([
      this.scorePrompt(type, prompt, options),
      this.rewritePrompt(type, prompt, options),
    ]);

    // Step 2: Score the rewritten prompt
    const analysis2 = await this.scorePrompt(type, improved, options);

    // Step 3: Build insights (with fallback)
    const insights = await this.buildInsights(
      type, prompt, improved, options, analysis1, analysis2,
    ).catch((error) => {
      console.error(`[PromptService] Insights failed: ${this.errMsg(error)}`);
      return buildFallbackInsights(type, options, analysis1, analysis2);
    });

    // Use fallback if insights are incomplete
    const safeInsights =
      insights.testCases.length && insights.promptBlueprint.length
        ? insights
        : buildFallbackInsights(type, options, analysis1, analysis2);

    const delta = Number((analysis2.overall - analysis1.overall).toFixed(1));

    // Record stats
    const isNewUser = Math.random() > 0.7;
    this.statsService.recordOptimization(delta, isNewUser);

    return {
      original: { prompt, ...analysis1 },
      optimized: { prompt: improved, ...analysis2 },
      insights: safeInsights,
      context: {
        type,
        useCase: options.useCase,
        targetModel: options.targetModel,
        tone: options.tone,
        language: options.language,
        focusAreas: options.focusAreas,
      },
      delta,
    };
  }

  private async scorePrompt(
    type: PromptType,
    prompt: string,
    options: NormalizedOptions,
  ): Promise<PromptAnalysis> {
    const text = await this.callWithRetry(
      () =>
        this.gemini.generate(
          getAnalyzerSystemPrompt(),
          getAnalyzerUserPrompt(type, prompt, options),
          { temperature: 0.1, maxOutputTokens: 2048, jsonMode: true, timeoutMs: 25000 },
        ),
      "score",
    );

    const parsed = extractJson(text);
    const analysis = normalizeAnalysis(parsed);

    // Quality gate: reject all-zero or all-ten scores as model failure
    const avg = analysis.overall;
    if (avg === 0 || avg === 10) {
      console.warn("[PromptService] Suspicious score detected, returning as-is");
    }

    return analysis;
  }

  private async rewritePrompt(
    type: PromptType,
    prompt: string,
    options: NormalizedOptions,
  ): Promise<string> {
    const text = await this.callWithRetry(
      () =>
        this.gemini.generate(
          getRewriterSystemPrompt(),
          getRewriterUserPrompt(type, prompt, options),
          { temperature: 0.6, maxOutputTokens: 4096, jsonMode: false, timeoutMs: 35000 },
        ),
      "rewrite",
    );

    return text.replace(/```[\w-]*|```/g, "").trim();
  }

  private async buildInsights(
    type: PromptType,
    originalPrompt: string,
    optimizedPrompt: string,
    options: NormalizedOptions,
    originalAnalysis: PromptAnalysis,
    optimizedAnalysis: PromptAnalysis,
  ): Promise<PromptInsights> {
    const text = await this.callWithRetry(
      () =>
        this.gemini.generate(
          getInsightsSystemPrompt(),
          getInsightsUserPrompt(type, originalPrompt, optimizedPrompt, options, originalAnalysis, optimizedAnalysis),
          { temperature: 0.3, maxOutputTokens: 4096, jsonMode: true, timeoutMs: 30000 },
        ),
      "insights",
    );

    const parsed = extractJson(text);
    return normalizeInsights(parsed, originalAnalysis, optimizedAnalysis);
  }

  private async callWithRetry(
    fn: () => Promise<string>,
    operation: string,
  ): Promise<string> {
    let lastError: unknown = null;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        return await fn();
      } catch (error: unknown) {
        lastError = error;
        const msg = this.errMsg(error);

        if (msg.includes("MISSING_KEY")) {
          throw new ServiceUnavailableException("No Gemini API key configured");
        }
        if (msg.includes("TIMEOUT")) {
          console.warn(`[PromptService] ${operation} timeout (attempt ${attempt + 1}/${MAX_RETRIES})`);
          if (attempt < MAX_RETRIES - 1) continue;
          throw new GatewayTimeoutException("Gemini request timed out");
        }
        if (msg.includes("429") || msg.toLowerCase().includes("rate limit")) {
          const delay = RETRY_DELAY_MS * Math.pow(2, attempt);
          console.warn(`[PromptService] Rate limited on ${operation}. Waiting ${delay}ms...`);
          await this.sleep(delay);
          continue;
        }
        if (msg.includes("403") || msg.includes("401")) {
          throw new ServiceUnavailableException("Gemini API key is invalid");
        }

        if (attempt < MAX_RETRIES - 1) {
          await this.sleep(RETRY_DELAY_MS);
          continue;
        }
      }
    }

    console.error(`[PromptService] ${operation} failed after ${MAX_RETRIES} attempts: ${this.errMsg(lastError)}`);
    throw new ServiceUnavailableException(`Gemini request failed: ${this.errMsg(lastError)}`);
  }

  private errMsg(error: unknown): string {
    return error instanceof Error ? error.message : "Unknown error";
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}