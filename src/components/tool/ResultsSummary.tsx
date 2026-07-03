import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';
import { Result } from './tool-types';

interface ResultsSummaryProps {
  result: Result;
  useCase: string;
  targetModel: string;
  tone: string;
  language: string;
}

export default function ResultsSummary({ result, useCase, targetModel, tone, language }: ResultsSummaryProps) {
  const t = useTranslations('Tool');

  return (
    <>
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>{t('resultsSummary.verdict')}</span>
          <strong className={styles.summaryValue} dir="auto">{result.insights.verdict}</strong>
          <p dir="auto">{result.insights.summary}</p>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>{t('resultsSummary.scoreDelta')}</span>
          <strong className={styles.summaryValue}>
            {result.delta > 0 ? '+' : ''}{result.delta.toFixed(1)}
          </strong>
          <p>{t('resultsSummary.original')} {result.original.overall.toFixed(1)} → {t('resultsSummary.optimized')} {result.optimized.overall.toFixed(1)}</p>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>{t('resultsSummary.strategyFit')}</span>
          <strong className={styles.summaryValue}>{t(`useCases.${useCase}`)}</strong>
          <p>{targetModel} · {tone} · {language}</p>
        </div>
      </div>

      <div className={styles.contextTags}>
        {result.context.focusAreas.map(area => (
          <span key={area} className={styles.contextTag}>{t(`focusAreasList.${area}`)}</span>
        ))}
      </div>
    </>
  );
}
