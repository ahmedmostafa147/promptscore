import { useTranslations } from 'next-intl';
import type { PromptAnalysis } from '@/shared/prompt';
import { SCORE_DIMENSIONS } from '../lib/constants';
import { scoreBand, scoreColor } from '../lib/format';
import styles from './optimizer.module.css';

/**
 * One score sheet: the grade set large in the margin rail, the six
 * dimensions measured on a ten-cell ruler beside it.
 */
function ScorePanel({
  label,
  analysis,
  accent,
}: {
  label: string;
  analysis: PromptAnalysis;
  accent?: boolean;
}) {
  const t = useTranslations('Tool');

  return (
    <div className={`${styles.panel} ${accent ? styles.panelAccent : ''}`}>
      <div className={styles.panelHeader}>
        <span className={styles.overallScore} style={{ color: scoreColor(analysis.overall) }}>
          {analysis.overall.toFixed(1)}
        </span>
        <span className={styles.panelTitle}>{label}</span>
        <span className={styles.bandLabel}>{t(`bands.${scoreBand(analysis.overall)}`)}</span>
      </div>

      <div className={styles.panelBody}>
        {SCORE_DIMENSIONS.map((dimension) => {
          const value = analysis.scores[dimension];
          const color = scoreColor(value);

          return (
            <div key={dimension} className={styles.dim}>
              <div className={styles.dimHeader}>
                <span className={styles.dimName}>{t(`dims.${dimension}`)}</span>
                <span className={styles.dimScore} style={{ color }}>
                  {value.toFixed(1)}
                </span>
              </div>
              <div
                className={styles.barTrack}
                role="meter"
                aria-valuenow={value}
                aria-valuemin={0}
                aria-valuemax={10}
                aria-label={t(`dims.${dimension}`)}
              >
                <div
                  className={styles.barFill}
                  style={{ width: `${value * 10}%`, background: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ScoreComparison({
  original,
  optimized,
}: {
  original: PromptAnalysis;
  optimized: PromptAnalysis;
}) {
  const t = useTranslations('Tool.scoreComparison');

  return (
    <>
      <div className={styles.subSectionLabel}>{t('title')}</div>
      <div className={styles.panels}>
        <ScorePanel label={t('original')} analysis={original} />
        <ScorePanel label={t('optimized')} analysis={optimized} accent />
      </div>
    </>
  );
}
