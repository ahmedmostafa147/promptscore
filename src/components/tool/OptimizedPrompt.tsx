import { useState } from 'react';
import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';
import { Result } from './tool-types';

interface OptimizedPromptProps {
  result: Result;
  useCase: string;
  targetModel: string;
  tone: string;
  language: string;
}

export default function OptimizedPrompt({ result, useCase, targetModel, tone, language }: OptimizedPromptProps) {
  const t = useTranslations('Tool');
  const t2 = useTranslations('Tool.optimizedPrompt');
  const [copied, setCopied] = useState(false);
  const [reportCopied, setReportCopied] = useState(false);

  function copyPrompt() {
    navigator.clipboard.writeText(result.optimized.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function copyReport() {
    const report = [
      `# ${t2('reportTitle')}`,
      '',
      `- ${t2('promptType')}: ${t(`types.${result.context.type}.label`)}`,
      `- ${t2('useCase')}: ${t(`useCases.${useCase}`)}`,
      `- ${t2('targetModel')}: ${targetModel}`,
      `- ${t2('tone')}: ${tone}`,
      `- ${t2('language')}: ${language}`,
      `- ${t2('verdict')}: ${result.insights.verdict}`,
      `- ${t2('scoreDelta')}: ${result.delta > 0 ? '+' : ''}${result.delta.toFixed(1)}`,
      '',
      `## ${t2('summary')}`,
      result.insights.summary,
      '',
      `## ${t2('optimizedTitle')}`,
      result.optimized.prompt,
      '',
      `## ${t2('recommendations')}`,
      ...result.insights.recommendations.map(i => `- ${i}`),
      '',
      `## ${t2('promptBlueprint')}`,
      ...result.insights.promptBlueprint.map(i => `- ${i.section}: ${i.purpose}`),
      '',
      `## ${t2('testCases')}`,
      ...result.insights.testCases.map(i => `- ${i.title}: ${i.input} | ${t2('expected')}: ${i.expectedBehavior}`),
    ].join('\n');

    navigator.clipboard.writeText(report);
    setReportCopied(true);
    setTimeout(() => setReportCopied(false), 1800);
  }

  return (
    <div className={styles.rewriteWrap}>
      <div className={styles.subSectionLabel}>{t2('title')}</div>
      <div className={styles.improvedPanel}>
        <div className={styles.improvedHeader}>
          <span className={styles.improvedTitle}>{t2('rewrittenOutput')}</span>
          <div className={styles.copyActions}>
            <button className={styles.copyBtn} onClick={copyPrompt} aria-label={copied ? t2('copiedPrompt') : t2('copyPrompt')}>
              {copied ? t2('copiedPrompt') : t2('copyPrompt')}
            </button>
            <button className={styles.copyBtn} onClick={copyReport} aria-label={reportCopied ? t2('copiedReport') : t2('copyReport')}>
              {reportCopied ? t2('copiedReport') : t2('copyReport')}
            </button>
          </div>
        </div>
        <div className={styles.improvedBody}>
          <pre className={styles.improvedText} dir="auto">{result.optimized.prompt}</pre>
        </div>
      </div>
    </div>
  );
}
