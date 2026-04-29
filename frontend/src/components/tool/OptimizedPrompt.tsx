import { useState } from 'react';
import styles from './ToolSection.module.css';
import { Result, useCaseLabel } from './tool-types';

interface OptimizedPromptProps {
  result: Result;
  useCase: string;
  targetModel: string;
  tone: string;
  language: string;
}

export default function OptimizedPrompt({ result, useCase, targetModel, tone, language }: OptimizedPromptProps) {
  const [copied, setCopied] = useState(false);
  const [reportCopied, setReportCopied] = useState(false);

  function copyPrompt() {
    navigator.clipboard.writeText(result.optimized.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function copyReport() {
    const report = [
      '# PromptScore Report',
      '',
      `- Prompt type: ${result.context.type}`,
      `- Use case: ${useCaseLabel(useCase)}`,
      `- Target model: ${targetModel}`,
      `- Tone: ${tone}`,
      `- Language: ${language}`,
      `- Verdict: ${result.insights.verdict}`,
      `- Score delta: ${result.delta > 0 ? '+' : ''}${result.delta.toFixed(1)}`,
      '',
      '## Summary',
      result.insights.summary,
      '',
      '## Optimized Prompt',
      result.optimized.prompt,
      '',
      '## Recommendations',
      ...result.insights.recommendations.map(i => `- ${i}`),
      '',
      '## Prompt Blueprint',
      ...result.insights.promptBlueprint.map(i => `- ${i.section}: ${i.purpose}`),
      '',
      '## Test Cases',
      ...result.insights.testCases.map(i => `- ${i.title}: ${i.input} | Expected: ${i.expectedBehavior}`),
    ].join('\n');

    navigator.clipboard.writeText(report);
    setReportCopied(true);
    setTimeout(() => setReportCopied(false), 1800);
  }

  return (
    <div className={styles.rewriteWrap}>
      <div className={styles.subSectionLabel}>Optimized prompt</div>
      <div className={styles.improvedPanel}>
        <div className={styles.improvedHeader}>
          <span className={styles.improvedTitle}>Rewritten output</span>
          <div className={styles.copyActions}>
            <button className={styles.copyBtn} onClick={copyPrompt}>
              {copied ? 'Copied prompt' : 'Copy prompt'}
            </button>
            <button className={styles.copyBtn} onClick={copyReport}>
              {reportCopied ? 'Copied report' : 'Copy report'}
            </button>
          </div>
        </div>
        <div className={styles.improvedBody}>
          <pre className={styles.improvedText}>{result.optimized.prompt}</pre>
        </div>
      </div>
    </div>
  );
}
