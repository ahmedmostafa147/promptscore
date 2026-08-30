import { useTranslations } from 'next-intl';
import type { OptimizationResult } from '@/shared/prompt';
import { formatDelta } from '../lib/format';
import styles from './optimizer.module.css';

export default function ResultsSummary({ result }: { result: OptimizationResult }) {
  const t = useTranslations('Tool');
  const { context, insights, original, optimized, delta } = result;

  return (
    <>
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>{t('resultsSummary.verdict')}</span>
          <strong className={styles.summaryValue} dir="auto">
            {insights.verdict}
          </strong>
          <p dir="auto">{insights.summary}</p>
        </div>

        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>{t('resultsSummary.scoreDelta')}</span>
          <strong className={styles.numLarge}>{formatDelta(delta)}</strong>
          {/* Two labelled scores rather than an arrow, which mirrors unhelpfully in RTL. */}
          <p className={styles.deltaFromTo}>
            <span>
              {t('resultsSummary.original')} <span className={styles.num}>{original.overall.toFixed(1)}</span>
            </span>
            <span aria-hidden>·</span>
            <span>
              {t('resultsSummary.optimized')} <span className={styles.num}>{optimized.overall.toFixed(1)}</span>
            </span>
          </p>
        </div>

        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>{t('resultsSummary.strategyFit')}</span>
          <strong className={styles.summaryValue}>{t(`useCases.${context.useCase}`)}</strong>
          <p dir="auto">
            {context.tone} · {context.language}
          </p>
        </div>
      </div>

      <div className={styles.contextTags}>
        {context.focusAreas.map((area) => (
          <span key={area} className={styles.contextTag}>
            {t(`focusAreasList.${area}`)}
          </span>
        ))}
      </div>
    </>
  );
}
