'use client';

import { useCallback, useSyncExternalStore } from 'react';

import { MAX_RECENT_RUNS } from '../lib/constants';
import {
  getServerSnapshot,
  getSnapshot,
  setRuns,
  subscribe,
} from '../lib/recent-runs-store';
import type { RecentRun } from '../lib/types';

export interface UseRecentRuns {
  runs: RecentRun[];
  add: (run: RecentRun) => void;
  remove: (id: string) => void;
  clear: () => void;
}

/** Run history backed by `localStorage`, exposed as a React store. */
export function useRecentRuns(): UseRecentRuns {
  const runs = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const add = useCallback((run: RecentRun) => {
    // Re-running the same prompt replaces its previous entry rather than
    // pushing a near-duplicate card into the drawer.
    setRuns(
      [run, ...getSnapshot().filter((item) => item.form.prompt !== run.form.prompt)].slice(
        0,
        MAX_RECENT_RUNS,
      ),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setRuns(getSnapshot().filter((run) => run.id !== id));
  }, []);

  const clear = useCallback(() => setRuns([]), []);

  return { runs, add, remove, clear };
}
