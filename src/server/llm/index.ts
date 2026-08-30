import { GeminiProvider } from './providers/gemini';
import { OpenAiCompatibleProvider } from './providers/openai-compatible';
import { LlmError, type LlmProvider, type LlmRequest } from './types';

export { LlmError } from './types';
export type { LlmErrorCode, LlmRequest } from './types';

const DEFAULTS: Omit<LlmRequest, 'system' | 'user'> = {
  temperature: 0.1,
  maxOutputTokens: 4096,
  json: true,
  timeoutMs: 45_000,
};

/**
 * Builds the provider chain in preference order: Groq (fastest), then Gemini
 * direct, then OpenRouter as a broad fallback. Unconfigured providers are
 * dropped rather than attempted.
 */
function buildProviders(): LlmProvider[] {
  return [
    new OpenAiCompatibleProvider({
      name: 'groq',
      apiKey: process.env.GROQ_API_KEY ?? '',
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      models: ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'],
    }),
    new GeminiProvider(process.env.GEMINI_API_KEY ?? '', ['gemini-2.5-flash', 'gemini-3.6-flash']),
    new OpenAiCompatibleProvider({
      name: 'openrouter',
      apiKey: process.env.OPENROUTER_API_KEY ?? '',
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      models: [
        'google/gemini-2.5-flash',
        'openai/gpt-oss-120b',
        'deepseek/deepseek-chat-v3-0324:free',
      ],
      // OpenRouter routes across the whole list itself; one request covers all.
      multiModel: true,
      extraBody: { route: 'fallback' },
      extraHeaders: {
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL ?? 'https://promptscore.app',
        'X-Title': 'PromptScore',
      },
    }),
  ].filter((provider) => provider.isConfigured);
}

/** Fans a single completion request across the configured provider chain. */
export class LlmClient {
  private readonly providers: LlmProvider[];

  constructor(providers: LlmProvider[] = buildProviders()) {
    this.providers = providers;
  }

  get isConfigured(): boolean {
    return this.providers.length > 0;
  }

  async complete(
    system: string,
    user: string,
    overrides: Partial<Omit<LlmRequest, 'system' | 'user'>> = {},
  ): Promise<string> {
    if (!this.isConfigured) {
      throw new LlmError('not_configured', 'No LLM provider is configured');
    }

    const request: LlmRequest = { ...DEFAULTS, ...overrides, system, user };
    let lastError: LlmError | undefined;

    for (const provider of this.providers) {
      try {
        return await provider.complete(request);
      } catch (error) {
        lastError = LlmError.from(error, `${provider.name} failed`);
        console.warn(`[llm] ${provider.name} exhausted: ${lastError.message}`);
      }
    }

    throw lastError ?? new LlmError('upstream_error', 'All LLM providers failed');
  }
}

let cached: LlmClient | undefined;

/** Lazily built so tests can construct their own client with stub providers. */
export function getLlmClient(): LlmClient {
  cached ??= new LlmClient();
  return cached;
}
