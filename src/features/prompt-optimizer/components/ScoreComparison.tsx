import { useTranslations } from 'next-intl';
import type { PromptAnalysis } from '@/shared/prompt';
import { SCORE_DIMENSIONS } from '../lib/constants';
import { scoreBand, scoreColor } from '../lib/format';
import styles from './optimizer.module.css';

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
        <span className={styles.panelTitle}>{label}</span>
        <span className={styles.overallScore} style={{ color: scoreColor(analysis.overall) }}>
          {analysis.overall.toFixed(1)}
          <span style={{ fontSize: 11, marginInlineStart: 6, opacity: 0.7 }}>
            {t(`bands.${scoreBand(analysis.overall)}`)}
          </span>
        </span>
      </div>
      <div className={styles.panelBody}>
        {SCORE_DIMENSIONS.map((dimension) => {
          const value = analysis.scores[dimension];
          return (
            <div key={dimension} className={styles.dim}>
              <div className={styles.dimHeader}>
                <span className={styles.dimName}>{t(`dims.${dimension}`)}</span>
                <span style={{ color: scoreColor(value), fontSize: 12 }}>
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
                  style={{ width: `${value * 10}%`, background: scoreColor(value) }}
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
