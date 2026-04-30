import { GoogleGenerativeAI } from '@google/generative-ai';

type KeyProvider = 'gemini' | 'openrouter';

interface KeyEntry {
  key: string;
  provider: KeyProvider;
  cooldownUntil: number;
  totalUsed: number;
  totalErrors: number;
}

const DEFAULT_COOLDOWN_MS = 60_000;

const OPENROUTER_BASE = 'https://openrouter.ai/api/v1/chat/completions';

export class GeminiKeyPool {
  private readonly keys: KeyEntry[] = [];
  private currentIndex = 0;
  private readonly modelName: string;
  private readonly openRouterModel: string;

  constructor(modelName: string) {
    this.modelName = modelName;
    this.openRouterModel = this.mapToOpenRouterModel(modelName);
    this.loadKeys();

    const geminiCount = this.keys.filter(k => k.provider === 'gemini').length;
    const orCount = this.keys.filter(k => k.provider === 'openrouter').length;
    console.log(
      `[KeyPool] Loaded ${this.keys.length} key(s): ${geminiCount} Gemini + ${orCount} OpenRouter | Model: ${modelName}`,
    );
  }

  get size(): number {
    return this.keys.length;
  }

  get availableCount(): number {
    const now = Date.now();
    return this.keys.filter(k => k.cooldownUntil <= now).length;
  }

  private _lastUsedKeyIndex = -1;

  get lastUsedKeyIndex(): number {
    return this._lastUsedKeyIndex;
  }

  async generateContent(prompt: string): Promise<{ text: string; keyIndex: number }> {
    const entry = this.getNextEntry();
    if (!entry) throw new Error('NO_KEYS_CONFIGURED');

    const { keyEntry, index } = entry;
    keyEntry.totalUsed++;
    this._lastUsedKeyIndex = index;

    if (keyEntry.provider === 'openrouter') {
      const text = await this.callOpenRouter(keyEntry.key, prompt);
      return { text, keyIndex: index };
    }

    const text = await this.callGemini(keyEntry.key, prompt);
    return { text, keyIndex: index };
  }

  markCooldown(keyIndex: number, durationMs?: number): void {
    if (keyIndex < 0 || keyIndex >= this.keys.length) return;

    const entry = this.keys[keyIndex];
    entry.cooldownUntil = Date.now() + (durationMs || DEFAULT_COOLDOWN_MS);
    entry.totalErrors++;

    const masked = entry.key.slice(0, 8) + '...' + entry.key.slice(-4);
    console.warn(
      `[KeyPool] Key #${keyIndex} [${entry.provider}] (${masked}) cooldown ${Math.round((durationMs || DEFAULT_COOLDOWN_MS) / 1000)}s. ` +
        `Available: ${this.availableCount}/${this.keys.length}`,
    );
  }

  private getNextEntry(): { keyEntry: KeyEntry; index: number } | null {
    if (!this.keys.length) return null;

    const now = Date.now();
    const total = this.keys.length;

    // Try to find an available key
    for (let i = 0; i < total; i++) {
      const idx = (this.currentIndex + i) % total;
      const entry = this.keys[idx];
      if (entry.cooldownUntil <= now) {
        this.currentIndex = (idx + 1) % total;
        return { keyEntry: entry, index: idx };
      }
    }

    // All in cooldown — use the one expiring soonest
    let soonestIdx = 0;
    for (let i = 1; i < total; i++) {
      if (this.keys[i].cooldownUntil < this.keys[soonestIdx].cooldownUntil) {
        soonestIdx = i;
      }
    }

    this.currentIndex = (soonestIdx + 1) % total;
    return { keyEntry: this.keys[soonestIdx], index: soonestIdx };
  }

  private async callGemini(key: string, prompt: string): Promise<string> {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: this.modelName });
    const result = await model.generateContent(prompt);
    return result.response.text();
  }

  private async callOpenRouter(key: string, prompt: string): Promise<string> {
    const res = await fetch(OPENROUTER_BASE, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://promptscore.app',
        'X-Title': 'PromptScore',
      },
      body: JSON.stringify({
        models: [
          this.openRouterModel,
          'qwen/qwen3-coder:free',
          'nvidia/nemotron-3-super:free',
          'openai/gpt-oss-120b:free',
          'google/gemma-4-31b-it:free',
          'google/gemma-4-26b-a4b-it:free',
          'minimax/minimax-m2.5:free',
          'z-ai/glm-4.5-air:free',
          'meta-llama/llama-3.3-70b-instruct:free'
        ],
        route: 'fallback',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.4,
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      const status = res.status;

      if (status === 429 || body.toLowerCase().includes('rate limit') || body.toLowerCase().includes('quota')) {
        throw new Error(`429 Too Many Requests: OpenRouter rate limit exceeded`);
      }

      throw new Error(`OpenRouter error (${status}): ${body.slice(0, 300)}`);
    }

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;

    if (!text) {
      throw new Error('OpenRouter returned empty response');
    }

    return text;
  }

  private mapToOpenRouterModel(geminiModel: string): string {
    const map: Record<string, string> = {
      'gemini-3.1-flash': 'google/gemini-3.1-flash',
      'gemini-2.5-flash': 'google/gemini-2.5-flash',
      'gemini-2.0-flash': 'google/gemini-2.0-flash-001',
      'gemini-flash-latest': 'google/gemini-2.0-flash-001',
      'gemini-pro': 'google/gemini-pro',
    };

    return map[geminiModel] || `google/${geminiModel}`;
  }

  private detectProvider(key: string): KeyProvider {
    if (key.startsWith('sk-or-')) return 'openrouter';
    return 'gemini';
  }

  private loadKeys(): void {
    const fromList = (process.env.GEMINI_API_KEYS || '')
      .split(',')
      .map(k => k.trim())
      .filter(Boolean);

    const single = process.env.GEMINI_API_KEY?.trim() || '';

    const all = [...fromList];
    if (single && !all.includes(single)) all.push(single);

    const unique = [...new Set(all)].filter(k => k.length > 10);

    for (const key of unique) {
      this.keys.push({
        key,
        provider: this.detectProvider(key),
        cooldownUntil: 0,
        totalUsed: 0,
        totalErrors: 0,
      });
    }
  }
}
