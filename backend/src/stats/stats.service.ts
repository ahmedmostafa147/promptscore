import { Injectable, OnModuleInit } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";

export interface AppStats {
  users: number;
  prompts: number;
  totalImprovementDelta: number;
}

@Injectable()
export class StatsService implements OnModuleInit {
  private readonly statsFilePath = path.join(
    process.cwd(),
    "data",
    "stats.json",
  );
  private stats: AppStats = {
    users: 0,
    prompts: 0,
    totalImprovementDelta: 0,
  };

  onModuleInit() {
    this.ensureDataDir();
    this.loadStats();
  }

  private ensureDataDir() {
    const dataDir = path.dirname(this.statsFilePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  private loadStats() {
    if (fs.existsSync(this.statsFilePath)) {
      try {
        const raw = fs.readFileSync(this.statsFilePath, "utf8");
        this.stats = { ...this.stats, ...JSON.parse(raw) };
      } catch (err) {
        console.error("Failed to load stats, using defaults", err);
      }
    } else {
      this.saveStats(); // Save defaults
    }
  }

  private saveStats() {
    try {
      fs.writeFileSync(
        this.statsFilePath,
        JSON.stringify(this.stats, null, 2),
        "utf8",
      );
    } catch (err) {
      console.error("Failed to save stats", err);
    }
  }

  getStats() {
    const averageImprovement =
      this.stats.prompts > 0
        ? Math.round(this.stats.totalImprovementDelta / this.stats.prompts)
        : 0;

    return {
      users: this.stats.users,
      prompts: this.stats.prompts,
      averageImprovement: Math.min(100, Math.max(0, averageImprovement)), // As percentage
    };
  }

  recordOptimization(delta: number, isNewUser: boolean = false) {
    if (isNewUser) {
      this.stats.users += 1;
    }
    this.stats.prompts += 1;

    // delta is usually out of 10 (e.g. +5.5 score).
    // We convert it roughly to a percentage improvement for the display.
    // If the score improved by 5 out of 10, that's a 50% improvement theoretically.
    // But since the metric is just "Improvement %", let's say delta * 10 is the percentage.
    const percentageDelta = delta * 10;
    this.stats.totalImprovementDelta += percentageDelta;

    this.saveStats();
  }
}
