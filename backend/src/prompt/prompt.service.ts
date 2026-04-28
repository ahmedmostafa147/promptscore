import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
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

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
    this.model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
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
    const result = await this.model.generateContent(prompt);
    const text = result.response.text();
    const parsed = this.parseJsonObject(text);
    return this.normalizeAnalysis(parsed);
  }

  private async rewritePrompt(prompt: string): Promise<string> {
    const result = await this.model.generateContent(prompt);
    return result.response.text().replace(/```[\w-]*|```/g, '').trim();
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
