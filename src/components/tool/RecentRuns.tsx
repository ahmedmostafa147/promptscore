import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';
import { RecentRun, useCaseLabel } from './tool-types';

interface RecentRunsProps {
  runs: RecentRun[];
  onLoad: (run: RecentRun) => void;
}

export default function RecentRuns({ runs, onLoad }: RecentRunsProps) {
  const t = useTranslations('Tool');

  if (!runs.length) return null;

  return (
    <div id="recent-runs" className={styles.recentPanel}>
      <div className={styles.recentHeader}>
        <span className={styles.subSectionLabel}>{t('recentRunsTitle')}</span>
        <span className={styles.recentHint}>{t('recentRunsHint')}</span>
      </div>
      <div className={styles.recentList}>
        {runs.map(run => (
          <button key={run.id} type="button" className={styles.recentItem} onClick={() => onLoad(run)}>
            <strong>{run.title}</strong>
            <span>{t(`useCases.${run.useCase}`)} · {run.targetModel}</span>
            <span>{run.verdict} · {run.delta > 0 ? '+' : ''}{run.delta.toFixed(1)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
