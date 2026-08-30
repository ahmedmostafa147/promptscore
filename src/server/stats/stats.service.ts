import { promises as fs } from 'node:fs';
import path from 'node:path';

export interface AppStats {
  prompts: number;
  totalDelta: number;
}

export interface PublicStats {
  prompts: number;
  /** Mean score gain across all runs, on the same 0–10 scale as the scores. */
  averageDelta: number;
}

const STATS_PATH = path.join(process.cwd(), 'data', 'stats.json');

/**
 * Best-effort counter for prompts optimized.
 *
 * State is held in memory and mirrored to disk when the filesystem is writable.
 * Serverless runtimes have a read-only filesystem and ephemeral instances, so
 * persistence is treated as an optimization, never a guarantee — the service
 * degrades to per-instance counts instead of failing the request. Replace the
 * load/save pair with a database call if durable stats are ever needed.
 */
export class StatsService {
  private stats: AppStats = { prompts: 0, totalDelta: 0 };
  private loaded = false;
  private persistable = true;

  async read(): Promise<PublicStats> {
    await this.load();
    return {
      prompts: this.stats.prompts,
      averageDelta:
        this.stats.prompts > 0
          ? Number((this.stats.totalDelta / this.stats.prompts).toFixed(1))
          : 0,
    };
  }

  async recordOptimization(delta: number): Promise<void> {
    await this.load();
    this.stats.prompts++;
    this.stats.totalDelta += delta;
    await this.save();
  }

  private async load(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;

    try {
      const parsed: unknown = JSON.parse(await fs.readFile(STATS_PATH, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        const record = parsed as Partial<AppStats>;
        this.stats = {
          prompts: Number(record.prompts) || 0,
          totalDelta: Number(record.totalDelta) || 0,
        };
      }
    } catch {
      // Missing or unreadable file simply means "start from zero".
    }
  }

  private async save(): Promise<void> {
    if (!this.persistable) return;

    try {
      await fs.mkdir(path.dirname(STATS_PATH), { recursive: true });
      await fs.writeFile(STATS_PATH, JSON.stringify(this.stats, null, 2), 'utf8');
    } catch {
      // Read-only filesystem: stop retrying on every subsequent request.
      this.persistable = false;
      console.warn('[stats] Filesystem is not writable; stats are in-memory only');
    }
  }
}

let cached: StatsService | undefined;

export function getStatsService(): StatsService {
  cached ??= new StatsService();
  return cached;
}
