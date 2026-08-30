import { postJson } from '../http';
import { LlmError, type LlmProvider, type LlmRequest } from '../types';

interface GeminiPart {
  text?: string;
  /** Set on reasoning parts, which must not be treated as answer content. */
  thought?: boolean;
}

interface GeminiResponse {
  candidates?: { content?: { parts?: GeminiPart[] } }[];
  promptFeedback?: { blockReason?: string };
}

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

/** Google's native Generative Language API, which is not OpenAI-shaped. */
export class GeminiProvider implements LlmProvider {
  readonly name = 'gemini';

  constructor(
    private readonly apiKey: string,
    private readonly models: string[],
  ) {}

  get isConfigured(): boolean {
    return this.apiKey.length > 0;
  }

  async complete(request: LlmRequest): Promise<string> {
    let lastError: LlmError | undefined;

    for (const model of this.models) {
      try {
        return await this.call(model, request);
      } catch (error) {
        lastError = LlmError.from(error, `gemini ${model} failed`);
        if (lastError.code === 'unauthorized') throw lastError;
        console.warn(`[llm] gemini/${model}: ${lastError.message}`);
      }
    }

    throw lastError ?? new LlmError('upstream_error', 'gemini has no models configured');
  }

  private async call(model: string, request: LlmRequest): Promise<string> {
    const data = (await postJson(
      `${BASE_URL}/${model}:generateContent`,
      {
        systemInstruction: { parts: [{ text: request.system }] },
        contents: [{ role: 'user', parts: [{ text: request.user }] }],
        generationConfig: {
          temperature: request.temperature,
          maxOutputTokens: request.maxOutputTokens,
          // Gemini 2.5+ charges reasoning tokens against `maxOutputTokens`. Left
          // on, they consumed the whole budget and truncated the JSON mid-object,
          // so structured calls run with reasoning disabled.
          ...(request.json && {
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingBudget: 0 },
          }),
        },
      },
      {
        // Passed as a header rather than a query param so the key never lands in logs.
        headers: { 'x-goog-api-key': this.apiKey },
        timeoutMs: request.timeoutMs,
        provider: 'gemini',
      },
    )) as GeminiResponse;

    const blockReason = data.promptFeedback?.blockReason;
    if (blockReason) throw new LlmError('content_blocked', `Gemini blocked the prompt: ${blockReason}`);

    const text = (data.candidates?.[0]?.content?.parts ?? [])
      .filter((part) => part.text && !part.thought)
      .map((part) => part.text)
      .join('')
      .trim();

    if (!text) throw new LlmError('empty_response', 'Gemini returned no answer content');
    return text;
  }
}
