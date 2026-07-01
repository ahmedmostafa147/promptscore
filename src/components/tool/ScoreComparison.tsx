import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';
import { ScoreData, DIMS, scoreColor, scoreLabel } from './tool-types';

interface ScoreComparisonProps {
  original: ScoreData;
  optimized: ScoreData;
}

function ScorePanel({ label, data, accent }: { label: string; data: ScoreData; accent?: boolean }) {
  const t = useTranslations('Tool');
  
  return (
    <div className={`${styles.panel} ${accent ? styles.panelAccent : ''}`}>
      <div className={styles.panelHeader}>
        <span className={styles.panelTitle}>{label}</span>
        <span className={styles.overallScore} style={{ color: scoreColor(data.overall) }}>
          {data.overall.toFixed(1)}
          <span style={{ fontSize: 11, marginLeft: 6, opacity: 0.7 }}>{scoreLabel(data.overall)}</span>
        </span>
      </div>
      <div className={styles.panelBody}>
        {DIMS.map(dim => {
          const value = data.scores[dim.key] ?? 0;
          return (
            <div key={dim.key} className={styles.dim}>
              <div className={styles.dimHeader}>
                <span className={styles.dimName}>{t(`dims.${dim.key}`)}</span>
                <span style={{ color: scoreColor(value), fontSize: 12 }}>
                  {value.toFixed(1)} <span className="srOnly">{scoreLabel(value)}</span>
                </span>
              </div>
              <div className={styles.barTrack}>
                <div
                  className={styles.barFill}
                  style={{ width: `${(value / 10) * 100}%`, background: scoreColor(value) }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ScoreComparison({ original, optimized }: ScoreComparisonProps) {
  const t = useTranslations('Tool');
  
  const originalData = { ...original, scores: original.scores };
  const optimizedData = { ...optimized, scores: optimized.scores };

  return (
    <>
      <div className={styles.subSectionLabel}>{t('scoreComparison.title')}</div>
      <div className={styles.panels}>
        <ScorePanel 
          label={t('scoreComparison.original')} 
          data={original} 
        />
        <ScorePanel 
          label={t('scoreComparison.optimized')} 
          data={optimized} 
          accent 
        />
      </div>
    </>
  );
}
