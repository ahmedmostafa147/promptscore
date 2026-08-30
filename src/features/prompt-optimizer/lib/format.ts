import { SCORE_THRESHOLDS } from './constants';

export type ScoreBand = 'poor' | 'fair' | 'good';

/*
 * Marking-pen tones, kept in step with --color-mark-* in globals.css.
 * They are read into inline styles, so they cannot be CSS variables here.
 */
const BAND_COLORS: Record<ScoreBand, string> = {
  poor: '#a93d2c',
  fair: '#a97724',
  good: '#2c6a4c',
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
