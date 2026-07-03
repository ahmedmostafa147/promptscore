'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';
import { Result } from './tool-types';
import ScoreComparison from './ScoreComparison';
import OptimizedPrompt from './OptimizedPrompt';
import BlueprintGrid from './BlueprintGrid';
import TestCasesGrid from './TestCasesGrid';
import IssuesStrengths from './IssuesStrengths';
import ResultsSummary from './ResultsSummary';
import InsightsGrid from './InsightsGrid';

interface AnalysisDashboardProps {
  result: Result;
  useCase: string;
  targetModel: string;
  tone: string;
  language: string;
}

export default function AnalysisDashboard({
  result, useCase, targetModel, tone, language
}: AnalysisDashboardProps) {
  const t = useTranslations('Tool');
  const [activeTab, setActiveTab] = useState<'prompt' | 'scores' | 'blueprint' | 'testcases'>('prompt');

  const tabs = [
    { id: 'prompt', label: 'الأمر والمقارنة', icon: 'compare_arrows' },
    { id: 'scores', label: 'التقييم والتحليل', icon: 'analytics' },
    { id: 'blueprint', label: 'هيكلة البناء', icon: 'account_tree' },
    { id: 'testcases', label: 'حالات الاختبار', icon: 'rule' },
  ] as const;

  return (
    <div className={styles.dashboard}>
      {/* Tabs Header */}
      <div className={styles.tabsHeader}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`${styles.tabBtn} ${activeTab === tab.id ? styles.activeTab : ''}`}
          >
            <span className="material-symbols-outlined text-[20px]">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className={styles.tabContent}>
        {activeTab === 'prompt' && (
          <div className="flex flex-col gap-6">
            <ResultsSummary
              result={result} useCase={useCase}
              targetModel={targetModel} tone={tone} language={language}
            />
            
            <div className={styles.comparisonGrid}>
              {/* Original Prompt Card */}
              <div className={styles.comparisonCard}>
                <div className={styles.comparisonCardHeader}>
                  <span className="material-symbols-outlined text-[16px] text-muted">history</span>
                  <span>الأمر الأصلي (قبل التحسين)</span>
                  <span className={styles.comparisonScoreTag}>
                    {result.original.overall.toFixed(1)}/10
                  </span>
                </div>
                <div className={styles.comparisonCardBody}>
                  <pre className={styles.comparisonText} dir="auto">{result.original.prompt}</pre>
                </div>
              </div>

              {/* Optimized Prompt Card */}
              <div className={styles.comparisonCardOptimized}>
                <OptimizedPrompt
                  result={result} useCase={useCase}
                  targetModel={targetModel} tone={tone} language={language}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'scores' && (
          <div className="flex flex-col gap-8">
            <ScoreComparison original={result.original} optimized={result.optimized} />
            <IssuesStrengths data={result.original} />
          </div>
        )}

        {activeTab === 'blueprint' && (
          <div className="flex flex-col gap-8">
            <InsightsGrid insights={result.insights} />
            <BlueprintGrid items={result.insights.promptBlueprint} />
          </div>
        )}

        {activeTab === 'testcases' && (
          <div className="flex flex-col gap-6">
            <TestCasesGrid items={result.insights.testCases} />
          </div>
        )}
      </div>
    </div>
  );
}
