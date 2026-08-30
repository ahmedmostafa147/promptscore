import { postJson } from '../http';
import { LlmError, type LlmProvider, type LlmRequest } from '../types';

interface ChatCompletionResponse {
  choices?: { message?: { content?: string } }[];
  error?: { message?: string; code?: string };
}

export interface OpenAiCompatibleConfig {
  name: string;
  apiKey: string;
  endpoint: string;
  /** Tried in order; the first model that answers wins. */
  models: string[];
  extraHeaders?: Record<string, string>;
  /** Extra top-level body fields (e.g. OpenRouter's `route`). */
  extraBody?: Record<string, unknown>;
  /** Send all models in one request instead of looping (OpenRouter fallback routing). */
  multiModel?: boolean;
}

/**
 * Groq and OpenRouter both speak the OpenAI chat-completions dialect, so they
 * share one implementation parameterised by endpoint, models, and headers.
 */
export class OpenAiCompatibleProvider implements LlmProvider {
  readonly name: string;

  constructor(private readonly config: OpenAiCompatibleConfig) {
    this.name = config.name;
  }

  get isConfigured(): boolean {
    return this.config.apiKey.length > 0;
  }

  async complete(request: LlmRequest): Promise<string> {
    if (this.config.multiModel) {
      return this.call(this.config.models, request);
    }

    let lastError: LlmError | undefined;
    for (const model of this.config.models) {
      try {
        return await this.call([model], request);
      } catch (error) {
        lastError = LlmError.from(error, `${this.name} ${model} failed`);
        // An auth failure applies to every model — stop rather than burn the list.
        if (lastError.code === 'unauthorized') throw lastError;
        console.warn(`[llm] ${this.name}/${model}: ${lastError.message}`);
      }
    }
    throw lastError ?? new LlmError('upstream_error', `${this.name} has no models configured`);
  }

  private async call(models: string[], request: LlmRequest): Promise<string> {
    const data = (await postJson(
      this.config.endpoint,
      {
        ...(models.length === 1 ? { model: models[0] } : { models }),
        ...this.config.extraBody,
        messages: [
          { role: 'system', content: request.system },
          { role: 'user', content: request.user },
        ],
        temperature: request.temperature,
        max_tokens: request.maxOutputTokens,
        ...(request.json && { response_format: { type: 'json_object' } }),
      },
      {
        headers: { Authorization: `Bearer ${this.config.apiKey}`, ...this.config.extraHeaders },
        timeoutMs: request.timeoutMs,
        provider: this.name,
      },
    )) as ChatCompletionResponse;

    if (data.error) {
      throw new LlmError('upstream_error', data.error.message ?? `${this.name} error ${data.error.code}`);
    }

    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) throw new LlmError('empty_response', `${this.name} returned an empty response`);
    return content;
  }
}
