import styles from './ToolSection.module.css';
import { ScoreData, DIMS, scoreColor } from './tool-types';

interface ScoreComparisonProps {
  original: ScoreData;
  optimized: ScoreData;
}

function ScorePanel({ label, data, accent }: { label: string; data: ScoreData; accent?: boolean }) {
  return (
    <div className={`${styles.panel} ${accent ? styles.panelAccent : ''}`}>
      <div className={styles.panelHeader}>
        <span className={styles.panelTitle}>{label}</span>
        <span className={styles.overallScore} style={{ color: scoreColor(data.overall) }}>
          {data.overall.toFixed(1)}
        </span>
      </div>
      <div className={styles.panelBody}>
        {DIMS.map(dim => {
          const value = data.scores[dim.key] ?? 0;
          return (
            <div key={dim.key} className={styles.dim}>
              <div className={styles.dimHeader}>
                <span className={styles.dimName}>{dim.label}</span>
                <span style={{ color: scoreColor(value), fontSize: 12 }}>{value.toFixed(1)}</span>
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
  return (
    <>
      <div className={styles.subSectionLabel}>Score comparison</div>
      <div className={styles.panels}>
        <ScorePanel label="Original" data={original} />
        <ScorePanel label="Optimized" data={optimized} accent />
      </div>
    </>
  );
}
