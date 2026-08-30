import { SCORE_THRESHOLDS } from './constants';

export type ScoreBand = 'poor' | 'fair' | 'good';

const BAND_COLORS: Record<ScoreBand, string> = {
  poor: '#f87171',
  fair: '#f59e0b',
  good: '#4adeaa',
};

export function scoreBand(score: number): ScoreBand {
  if (score < SCORE_THRESHOLDS.poor) return 'poor';
  if (score < SCORE_THRESHOLDS.fair) return 'fair';
  return 'good';
}

export function scoreColor(score: number): string {
  return BAND_COLORS[scoreBand(score)];
}

/** Renders a signed delta, e.g. `+1.4` / `-0.6` / `0.0`. */
export function formatDelta(delta: number): string {
  return `${delta > 0 ? '+' : ''}${delta.toFixed(1)}`;
}

export function truncate(text: string, maxLength = 72): string {
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}
