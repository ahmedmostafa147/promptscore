import {
  BadRequestException,
  GatewayTimeoutException,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { GenerativeModel, GoogleGenerativeAI } from '@google/generative-ai';

type PromptType = 'text' | 'image' | 'video';
type ScoreKey = 'clarity' | 'specificity' | 'constraints' | 'context' | 'edge_safety' | 'efficiency';

interface PromptAnalysis {
  scores: Record<ScoreKey, number>;
  overall: number;
  issues: string[];
  strengths: string[];
}

const SCORE_KEYS: ScoreKey[] = [
  'clarity',
  'specificity',
  'constraints',
  'context',
  'edge_safety',
  'efficiency',
];
const MODEL_TIMEOUT_MS = 20000;
const DEFAULT_GEMINI_MODEL = 'gemini-flash-latest';

const TYPE_GUIDANCE: Record<PromptType, { analysis: string; rewrite: string }> = {
  text: {
    analysis: 'Focus on role definition, task clarity, output format, guardrails, and instruction efficiency.',
    rewrite:
      'Strengthen role, task boundaries, constraints, expected output format, and edge-case handling for text generation.',
  },
  image: {
    analysis:
      'Focus on subject clarity, composition, lighting, camera cues, style consistency, visual details, and negative constraints.',
    rewrite:
      'Strengthen visual composition, scene detail, style cues, lighting, camera language, and any useful negative constraints.',
  },
  video: {
    analysis:
      'Focus on scene sequencing, motion, pacing, shot direction, duration, style consistency, and continuity cues.',
    rewrite:
      'Strengthen pacing, shot progression, movement, continuity, cinematic detail, and production cues for video generation.',
  },
};

@Injectable()
export class PromptService {
  private readonly model: GenerativeModel;

  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      console.warn('⚠️  GEMINI_API_KEY not set');
    }

    const modelName = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
    this.model = genAI.getGenerativeModel({ model: modelName });
    console.log(`PromptScore Gemini model: ${modelName}`);
  }

  private getAnalyzerPrompt(type: PromptType, prompt: string): string {
    return `
You are a senior prompt quality evaluator.
Analyze the following ${type} prompt and return valid JSON only.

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
- Keep issues and strengths concise.
- Provide 2 to 4 issues and 2 to 4 strengths.
- ${TYPE_GUIDANCE[type].analysis}
- Return JSON only with no markdown fence or commentary.

Prompt:
"""
${prompt}
"""`.trim();
  }

  private getRewriterPrompt(type: PromptType, prompt: string): string {
    return `
You are an expert prompt engineer.
Rewrite the following ${type} prompt to be significantly better while preserving its original goal.

Requirements:
- Fix ambiguity, weak constraints, and missing context.
- ${TYPE_GUIDANCE[type].rewrite}
- Keep it practical and production-ready.
- Return only the improved prompt text with no markdown, bullets, or explanation.

Original prompt:
"""
${prompt}
"""`.trim();
  }

  async optimize(prompt: string, type: PromptType) {
    if (!prompt || prompt.trim().length < 10) {
      throw new BadRequestException('Prompt too short');
    }

    if (!process.env.GEMINI_API_KEY) {
      throw new InternalServerErrorException('GEMINI_API_KEY is missing on the backend service');
    }

    const analyzerPrompt = this.getAnalyzerPrompt(type, prompt);
    const rewriterPrompt = this.getRewriterPrompt(type, prompt);
    const [analysis1, improved] = await Promise.all([
      this.scorePrompt(analyzerPrompt),
      this.rewritePrompt(rewriterPrompt),
    ]);

    const analysis2 = await this.scorePrompt(this.getAnalyzerPrompt(type, improved));

    return {
      original: {
        prompt,
        ...analysis1,
      },
      optimized: {
        prompt: improved,
        ...analysis2,
      },
    };
  }

  private async scorePrompt(prompt: string): Promise<PromptAnalysis> {
    const text = await this.generateText(prompt, 'score');
    const parsed = this.parseJsonObject(text);
    return this.normalizeAnalysis(parsed);
  }

  private async rewritePrompt(prompt: string): Promise<string> {
    const text = await this.generateText(prompt, 'rewrite');
    return text.replace(/```[\w-]*|```/g, '').trim();
  }

  private async generateText(prompt: string, operation: 'score' | 'rewrite'): Promise<string> {
    try {
      const result = await Promise.race([
        this.model.generateContent(prompt),
        new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), MODEL_TIMEOUT_MS);
        }),
      ]);

      return result.response.text();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown Gemini error';
      console.error(`[PromptService] Gemini ${operation} failed: ${message}`);

      if (message === 'GEMINI_TIMEOUT') {
        throw new GatewayTimeoutException('Gemini request timed out');
      }

      if (
        message.includes('429') ||
        message.toLowerCase().includes('resource has been exhausted') ||
        message.toLowerCase().includes('quota')
      ) {
        throw new ServiceUnavailableException('Gemini quota was exceeded or temporarily unavailable');
      }

      if (
        message.includes('404') ||
        message.toLowerCase().includes('not found') ||
        message.toLowerCase().includes('not supported for generatecontent') ||
        message.toLowerCase().includes('model')
      ) {
        throw new ServiceUnavailableException('Configured Gemini model is unavailable');
      }

      if (
        message.toLowerCase().includes('api key') ||
        message.includes('403') ||
        message.toLowerCase().includes('permission') ||
        message.toLowerCase().includes('unauthorized')
      ) {
        throw new ServiceUnavailableException('Gemini API key is invalid or missing permissions');
      }

      throw new ServiceUnavailableException('Gemini request failed');
    }
  }

  private parseJsonObject(text: string): unknown {
    const clean = text.replace(/```json|```/gi, '').trim();
    const jsonMatch = clean.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      throw new InternalServerErrorException('Model returned an invalid scoring payload');
    }

    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      throw new InternalServerErrorException('Model returned malformed JSON');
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
      overall: raw?.overall == null ? Number(averagedOverall.toFixed(1)) : this.normalizeScore(raw.overall),
      issues: this.normalizeStringArray(raw?.issues),
      strengths: this.normalizeStringArray(raw?.strengths),
    };
  }

  private normalizeScore(value: unknown): number {
    const num = Number(value);
    if (!Number.isFinite(num)) {
      return 0;
    }

    return Number(Math.min(10, Math.max(0, num)).toFixed(1));
  }

  private normalizeStringArray(value: unknown): string[] {
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .filter((item): item is string => typeof item === 'string')
      .map(item => item.trim())
      .filter(Boolean)
      .slice(0, 4);
  }
}
