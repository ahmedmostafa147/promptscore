import { MAX_RECENT_RUNS } from './constants';
import type { RecentRun } from './types';

const STORAGE_KEY = 'promptscore-recent-runs';

/**
 * External store for the run history, read through `useSyncExternalStore`.
 *
 * Modelling `localStorage` as a store rather than effect-synced state keeps the
 * server snapshot (always empty) and the client snapshot distinct, so there is
 * no hydration mismatch and no setState-in-effect.
 */
const EMPTY: RecentRun[] = [];

let snapshot: RecentRun[] = EMPTY;
let hydrated = false;
const listeners = new Set<() => void>();

export function subscribe(listener: () => void): () => void {
  if (!hydrated) {
    hydrated = true;
    snapshot = read();
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): RecentRun[] {
  return snapshot;
}

/** The server has no storage, so it always renders an empty history. */
export function getServerSnapshot(): RecentRun[] {
  return EMPTY;
}

export function setRuns(runs: RecentRun[]): void {
  snapshot = runs.slice(0, MAX_RECENT_RUNS);
  write(snapshot);
  listeners.forEach((listener) => listener());
}

/** Storage holds data written by older builds, so every read is validated. */
function read(): RecentRun[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed.filter(isRecentRun).slice(0, MAX_RECENT_RUNS);
  } catch {
    return EMPTY;
  }
}

function write(runs: RecentRun[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(runs));
  } catch {
    // Quota exceeded or storage disabled. History is a convenience, not state
    // the app depends on, so a failed write is acceptable.
  }
}

function isRecentRun(value: unknown): value is RecentRun {
  if (!value || typeof value !== 'object') return false;
  const run = value as Partial<RecentRun>;
  return (
    typeof run.id === 'string' &&
    typeof run.title === 'string' &&
    typeof run.form?.prompt === 'string' &&
    typeof run.result?.delta === 'number'
  );
}
