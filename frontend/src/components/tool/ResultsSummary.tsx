import styles from './ToolSection.module.css';
import { Result, useCaseLabel } from './tool-types';

interface ResultsSummaryProps {
  result: Result;
  useCase: string;
  targetModel: string;
  tone: string;
  language: string;
}

export default function ResultsSummary({ result, useCase, targetModel, tone, language }: ResultsSummaryProps) {
  return (
    <>
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Verdict</span>
          <strong className={styles.summaryValue}>{result.insights.verdict}</strong>
          <p>{result.insights.summary}</p>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Score delta</span>
          <strong className={styles.summaryValue}>
            {result.delta > 0 ? '+' : ''}{result.delta.toFixed(1)}
          </strong>
          <p>Original {result.original.overall.toFixed(1)} → Optimized {result.optimized.overall.toFixed(1)}</p>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Strategy fit</span>
          <strong className={styles.summaryValue}>{useCaseLabel(useCase)}</strong>
          <p>{targetModel} · {tone} · {language}</p>
        </div>
      </div>

      <div className={styles.contextTags}>
        {result.context.focusAreas.map(area => (
          <span key={area} className={styles.contextTag}>{area}</span>
        ))}
      </div>
    </>
  );
}
