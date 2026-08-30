'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { OptimizationResult } from '@/shared/prompt';

import BlueprintGrid from './BlueprintGrid';
import InsightsGrid from './InsightsGrid';
import IssuesStrengths from './IssuesStrengths';
import OptimizedPrompt from './OptimizedPrompt';
import ResultsSummary from './ResultsSummary';
import ScoreComparison from './ScoreComparison';
import TestCasesGrid from './TestCasesGrid';
import styles from './optimizer.module.css';

const TABS = [
  { id: 'prompt', icon: 'compare_arrows' },
  { id: 'scores', icon: 'analytics' },
  { id: 'blueprint', icon: 'account_tree' },
  { id: 'testcases', icon: 'rule' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function AnalysisDashboard({ result }: { result: OptimizationResult }) {
  const t = useTranslations('Tool');
  const [activeTab, setActiveTab] = useState<TabId>('prompt');

  return (
    <div className={styles.dashboard}>
      <div className={styles.tabsHeader} role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`${styles.tabBtn} ${activeTab === tab.id ? styles.activeTab : ''}`}
          >
            <span className="icon text-[18px]" aria-hidden>
              {tab.icon}
            </span>
            <span>{t(`tabs.${tab.id}`)}</span>
          </button>
        ))}
      </div>

      <div className={styles.tabContent}>
        {activeTab === 'prompt' && (
          <div className="flex flex-col gap-6">
            <ResultsSummary result={result} />

            <div className={styles.comparisonGrid}>
              <div className={styles.comparisonCard}>
                <div className={styles.comparisonCardHeader}>
                  <span className="icon text-[16px]" aria-hidden>
                    history
                  </span>
                  <span>{t('comparison.original')}</span>
                  <span className={styles.comparisonScoreTag}>
                    {result.original.overall.toFixed(1)}/10
                  </span>
                </div>
                <div className={styles.comparisonCardBody}>
                  <pre className={styles.comparisonText} dir="auto">
                    {result.original.prompt}
                  </pre>
                </div>
              </div>

              <div className={styles.comparisonCardOptimized}>
                <OptimizedPrompt result={result} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'scores' && (
          <div className="flex flex-col gap-8">
            <ScoreComparison original={result.original} optimized={result.optimized} />
            <IssuesStrengths analysis={result.original} />
          </div>
        )}

        {activeTab === 'blueprint' && (
          <div className="flex flex-col gap-8">
            <InsightsGrid insights={result.insights} />
            <BlueprintGrid items={result.insights.promptBlueprint} />
          </div>
        )}

        {activeTab === 'testcases' && <TestCasesGrid items={result.insights.testCases} />}
      </div>
    </div>
  );
}
