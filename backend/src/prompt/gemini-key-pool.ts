import { GoogleGenerativeAI } from '@google/generative-ai';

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
  private _lastUsedKeyIndex = -1;

  constructor(modelName: string) {
    this.modelName = modelName;
    this.loadKeys();
    console.log(`[KeyPool] Loaded ${this.keys.length} Gemini key(s) | Model: ${modelName}`);
  }

  get size(): number { return this.keys.length; }

  get availableCount(): number {
    const now = Date.now();
    return this.keys.filter((k) => k.cooldownUntil <= now).length;
  }

  get lastUsedKeyIndex(): number { return this._lastUsedKeyIndex; }

  async generateContent(prompt: string): Promise<{ text: string; keyIndex: number }> {
    const entry = this.getNextEntry();
    if (!entry) throw new Error('NO_KEYS_CONFIGURED');

    const { keyEntry, index } = entry;
    keyEntry.totalUsed++;
    this._lastUsedKeyIndex = index;

    const genAI = new GoogleGenerativeAI(keyEntry.key);
    const model = genAI.getGenerativeModel({ model: this.modelName });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return { text, keyIndex: index };
  }

  markCooldown(keyIndex: number, durationMs?: number): void {
    if (keyIndex < 0 || keyIndex >= this.keys.length) return;
    const entry = this.keys[keyIndex];
    entry.cooldownUntil = Date.now() + (durationMs || DEFAULT_COOLDOWN_MS);
    entry.totalErrors++;
    const masked = entry.key.slice(0, 8) + '...' + entry.key.slice(-4);
    console.warn(`[KeyPool] Key #${keyIndex} (${masked}) cooldown ${Math.round((durationMs || DEFAULT_COOLDOWN_MS) / 1000)}s. Available: ${this.availableCount}/${this.keys.length}`);
  }

  private getNextEntry(): { keyEntry: KeyEntry; index: number } | null {
    if (!this.keys.length) return null;
    const now = Date.now();
    const total = this.keys.length;

    for (let i = 0; i < total; i++) {
      const idx = (this.currentIndex + i) % total;
      const entry = this.keys[idx];
      if (entry.cooldownUntil <= now) {
        this.currentIndex = (idx + 1) % total;
        return { keyEntry: entry, index: idx };
      }
    }

    let soonestIdx = 0;
    for (let i = 1; i < total; i++) {
      if (this.keys[i].cooldownUntil < this.keys[soonestIdx].cooldownUntil) soonestIdx = i;
    }
    this.currentIndex = (soonestIdx + 1) % total;
    return { keyEntry: this.keys[soonestIdx], index: soonestIdx };
  }

  private loadKeys(): void {
    const fromList = (process.env.GEMINI_API_KEYS || '').split(',').map((k) => k.trim()).filter(Boolean);
    const single = process.env.GEMINI_API_KEY?.trim() || '';
    const all = [...fromList];
    if (single && !all.includes(single)) all.push(single);
    const unique = [...new Set(all)].filter((k) => k.length > 10);
    for (const key of unique) {
      this.keys.push({ key, cooldownUntil: 0, totalUsed: 0, totalErrors: 0 });
    }
  }
}