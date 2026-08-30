'use client';

import { useTranslations } from 'next-intl';
import type { OptimizationResult } from '@/shared/prompt';
import { useCopy } from '../hooks/use-copy';
import { buildReport } from '../lib/report';
import styles from './optimizer.module.css';

export default function OptimizedPrompt({ result }: { result: OptimizationResult }) {
  const t = useTranslations('Tool');
  const tp = useTranslations('Tool.optimizedPrompt');
  const prompt = useCopy();
  const report = useCopy();

  function copyReport() {
    report.copy(
      buildReport(result, {
        title: tp('reportTitle'),
        promptType: tp('promptType'),
        useCase: tp('useCase'),
        tone: tp('tone'),
        language: tp('language'),
        verdict: tp('verdict'),
        scoreDelta: tp('scoreDelta'),
        summary: tp('summary'),
        optimizedTitle: tp('optimizedTitle'),
        recommendations: tp('recommendations'),
        promptBlueprint: tp('promptBlueprint'),
        testCases: tp('testCases'),
        expected: tp('expected'),
        promptTypeValue: t(`types.${result.context.type}.label`),
        useCaseValue: t(`useCases.${result.context.useCase}`),
      }),
    );
  }

  return (
    <div className={styles.improvedPanel}>
      <div className={styles.improvedHeader}>
        <div className="flex items-center gap-2">
          <span className="icon text-[16px]" aria-hidden>
            edit_note
          </span>
          <span className={styles.improvedTitle}>{tp('rewrittenOutput')}</span>
          <span className={styles.comparisonScoreTagOptimized}>
            {result.optimized.overall.toFixed(1)}/10
          </span>
        </div>

        <div className={styles.copyActions}>
          <button
            type="button"
            className={styles.copyBtn}
            onClick={() => prompt.copy(result.optimized.prompt)}
          >
            <span className="icon text-[14px]" aria-hidden>
              content_copy
            </span>
            <span>{prompt.copied ? tp('copiedPrompt') : tp('copyPrompt')}</span>
          </button>
          <button type="button" className={styles.copyBtn} onClick={copyReport}>
            <span className="icon text-[14px]" aria-hidden>
              assignment
            </span>
            <span>{report.copied ? tp('copiedReport') : tp('copyReport')}</span>
          </button>
        </div>
      </div>

      <div className={styles.improvedBody}>
        <pre className={styles.improvedText} dir="auto">
          {result.optimized.prompt}
        </pre>
      </div>
    </div>
  );
}
