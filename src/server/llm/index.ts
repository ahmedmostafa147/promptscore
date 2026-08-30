import { GeminiProvider } from './providers/gemini';
import { LlmError, type LlmProvider, type LlmRequest } from './types';

export { LlmError } from './types';
export type { LlmErrorCode, LlmProvider, LlmRequest } from './types';

const DEFAULTS: Omit<LlmRequest, 'system' | 'user'> = {
  temperature: 0.1,
  maxOutputTokens: 4096,
  json: true,
  timeoutMs: 45_000,
};

/**
 * Builds the provider chain. Gemini is the only provider today; the list is
 * tried in order and unconfigured entries are dropped rather than attempted,
 * so adding another provider is a single entry here.
 */
function buildProviders(): LlmProvider[] {
  return [
    new GeminiProvider(process.env.GEMINI_API_KEY ?? '', ['gemini-2.5-flash', 'gemini-3.6-flash']),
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
