import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';
import { RecentRun, useCaseLabel } from './tool-types';

interface RecentRunsProps {
  runs: RecentRun[];
  onLoad: (run: RecentRun) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export default function RecentRuns({ runs, onLoad, onDelete, onClearAll }: RecentRunsProps) {
  const t = useTranslations('Tool');

  if (!runs.length) return null;

  return (
    <div id="recent-runs" className={styles.recentPanel}>
      <div className={styles.recentHeader}>
        <div className="flex flex-col gap-1 text-start">
          <span className={styles.subSectionLabel}>{t('recentRunsTitle')}</span>
          <span className={styles.recentHint}>{t('recentRunsHint')}</span>
        </div>
        <button 
          onClick={onClearAll}
          className="flex items-center gap-1 text-xs text-error/70 hover:text-error transition-colors px-3 py-1.5 rounded-full hover:bg-error/5 font-label-code"
        >
          <span className="material-symbols-outlined text-[16px]">delete_sweep</span>
          مسح السجل بالكامل
        </button>
      </div>

      <div className={styles.recentList}>
        {runs.map(run => {
          const isPositive = run.delta > 0;
          return (
            <div key={run.id} className={styles.recentCardWrapper}>
              <button 
                type="button" 
                className={styles.recentCard} 
                onClick={() => onLoad(run)}
              >
                <div className={styles.recentCardTop}>
                  <span className={styles.recentTypeIcon}>
                    <span className="material-symbols-outlined text-[16px]">
                      {run.type === 'image' ? 'image' : run.type === 'video' ? 'videocam' : 'description'}
                    </span>
                  </span>
                  <span className={styles.recentModelTag}>{run.targetModel}</span>
                  
                  <span className={`${styles.deltaBadge} ${isPositive ? styles.deltaPositive : styles.deltaNeutral}`}>
                    {isPositive ? '+' : ''}{run.delta.toFixed(1)}
                  </span>
                </div>

                <strong className={styles.recentCardTitle}>{run.title}</strong>
                
                <div className={styles.recentCardScores}>
                  <span>التقييم: {run.verdict}</span>
                </div>
              </button>
              
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(run.id);
                }}
                className={styles.recentDeleteBtn}
                title="حذف هذه العملية"
                aria-label="حذف هذه العملية"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
