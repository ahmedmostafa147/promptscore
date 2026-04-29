import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

interface KeyEntry {
  key: string;
  cooldownUntil: number;
  totalUsed: number;
  totalErrors: number;
}

const DEFAULT_COOLDOWN_MS = 60_000;

export class GeminiKeyPool {
  private readonly keys: KeyEntry[] = [];
  private currentIndex = 0;
  private readonly modelName: string;

  constructor(modelName: string) {
    this.modelName = modelName;
    this.loadKeys();
    console.log(`[KeyPool] Loaded ${this.keys.length} Gemini API key(s) for model: ${modelName}`);
  }

  get size(): number {
    return this.keys.length;
  }

  get availableCount(): number {
    const now = Date.now();
    return this.keys.filter(k => k.cooldownUntil <= now).length;
  }

  getModel(): { model: GenerativeModel; keyIndex: number } | null {
    if (!this.keys.length) return null;

    const now = Date.now();
    const totalKeys = this.keys.length;

    for (let attempt = 0; attempt < totalKeys; attempt++) {
      const index = (this.currentIndex + attempt) % totalKeys;
      const entry = this.keys[index];

      if (entry.cooldownUntil > now) continue;

      this.currentIndex = (index + 1) % totalKeys;
      entry.totalUsed++;

      const genAI = new GoogleGenerativeAI(entry.key);
      const model = genAI.getGenerativeModel({ model: this.modelName });

      return { model, keyIndex: index };
    }

    // All keys are in cooldown — find the one that expires soonest
    const soonest = this.keys.reduce((min, k) =>
      k.cooldownUntil < min.cooldownUntil ? k : min,
    );
    const soonestIndex = this.keys.indexOf(soonest);

    this.currentIndex = (soonestIndex + 1) % totalKeys;
    soonest.totalUsed++;

    const genAI = new GoogleGenerativeAI(soonest.key);
    const model = genAI.getGenerativeModel({ model: this.modelName });

    return { model, keyIndex: soonestIndex };
  }

  markCooldown(keyIndex: number, durationMs?: number): void {
    if (keyIndex < 0 || keyIndex >= this.keys.length) return;

    const entry = this.keys[keyIndex];
    entry.cooldownUntil = Date.now() + (durationMs || DEFAULT_COOLDOWN_MS);
    entry.totalErrors++;

    const remaining = this.availableCount;
    const masked = entry.key.slice(0, 8) + '...' + entry.key.slice(-4);
    console.warn(
      `[KeyPool] Key #${keyIndex} (${masked}) in cooldown for ${Math.round((durationMs || DEFAULT_COOLDOWN_MS) / 1000)}s. ` +
      `Available: ${remaining}/${this.keys.length}`,
    );
  }

  getStats(): { total: number; available: number; keys: Array<{ index: number; used: number; errors: number; cooldown: boolean }> } {
    const now = Date.now();
    return {
      total: this.keys.length,
      available: this.availableCount,
      keys: this.keys.map((k, i) => ({
        index: i,
        used: k.totalUsed,
        errors: k.totalErrors,
        cooldown: k.cooldownUntil > now,
      })),
    };
  }

  private loadKeys(): void {
    const keysFromEnv = this.loadFromEnvList();
    const singleKey = this.loadFromSingleEnv();

    const allKeys = [...keysFromEnv];

    if (singleKey && !allKeys.includes(singleKey)) {
      allKeys.push(singleKey);
    }

    const unique = [...new Set(allKeys)].filter(k => k.length > 10);

    for (const key of unique) {
      this.keys.push({
        key,
        cooldownUntil: 0,
        totalUsed: 0,
        totalErrors: 0,
      });
    }
  }

  private loadFromEnvList(): string[] {
    const raw = process.env.GEMINI_API_KEYS || '';
    return raw
      .split(',')
      .map(k => k.trim())
      .filter(Boolean);
  }

  private loadFromSingleEnv(): string | null {
    const key = process.env.GEMINI_API_KEY?.trim();
    return key || null;
  }
}
