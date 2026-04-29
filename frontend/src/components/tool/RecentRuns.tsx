import styles from './ToolSection.module.css';
import { RecentRun, useCaseLabel } from './tool-types';

interface RecentRunsProps {
  runs: RecentRun[];
  onLoad: (run: RecentRun) => void;
}

export default function RecentRuns({ runs, onLoad }: RecentRunsProps) {
  if (!runs.length) return null;

  return (
    <div className={styles.recentPanel}>
      <div className={styles.recentHeader}>
        <span className={styles.subSectionLabel}>Recent analyses</span>
        <span className={styles.recentHint}>Saved in this browser</span>
      </div>
      <div className={styles.recentList}>
        {runs.map(run => (
          <button key={run.id} type="button" className={styles.recentItem} onClick={() => onLoad(run)}>
            <strong>{run.title}</strong>
            <span>{useCaseLabel(run.useCase)} · {run.targetModel}</span>
            <span>{run.verdict} · {run.delta > 0 ? '+' : ''}{run.delta.toFixed(1)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
