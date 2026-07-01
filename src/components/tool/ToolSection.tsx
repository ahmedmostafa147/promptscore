'use client';

import { useEffect, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';

import {
  PromptType, FocusArea, Result, RecentRun,
  PROMPT_TYPES, truncate, useCaseLabel,
} from './tool-types';
import { StructuredError, classifyError } from './error-types';

import StrategyControls from './StrategyControls';
import PromptInput from './PromptInput';
import RecentRunsPanel from './RecentRuns';
import AnalysisProgress from './AnalysisProgress';
import ResultsSummary from './ResultsSummary';
import ScoreComparison from './ScoreComparison';
import OptimizedPrompt from './OptimizedPrompt';
import InsightsGrid from './InsightsGrid';
import BlueprintGrid from './BlueprintGrid';
import TestCasesGrid from './TestCasesGrid';
import IssuesStrengths from './IssuesStrengths';
import ErrorDisplay from './ErrorDisplay';
import { ErrorBoundary } from '@/components/ErrorBoundary';

const RECENT_RUNS_KEY = 'promptscore-recent-runs';

export default function ToolSection() {
  const t = useTranslations('Tool');
  const [prompt, setPrompt] = useState('');
  const [type, setType] = useState<PromptType>('text');
  const [useCase, setUseCase] = useState('general-assistant');
  const [targetModel, setTargetModel] = useState('ChatGPT / GPT-5');
  const [objective, setObjective] = useState('');
  const [audience, setAudience] = useState('');
  const [constraints, setConstraints] = useState('');
  const [outputFormat, setOutputFormat] = useState('Short answer with bullets');
  const [tone, setTone] = useState('Professional');
  const [language, setLanguage] = useState('English');
  const [focusAreas, setFocusAreas] = useState<FocusArea[]>(['clarity', 'guardrails', 'structure']);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<StructuredError | null>(null);
  const [recentRuns, setRecentRuns] = useState<RecentRun[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(true);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_RUNS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) setRecentRuns(parsed.slice(0, 6));
    } catch { setRecentRuns([]); }
  }, []);

  const persistRuns = useCallback((runs: RecentRun[]) => {
    setRecentRuns(runs);
    window.localStorage.setItem(RECENT_RUNS_KEY, JSON.stringify(runs));
  }, []);

  function toggleFocusArea(area: FocusArea) {
    setFocusAreas(cur => {
      if (cur.includes(area)) return cur.length === 1 ? cur : cur.filter(a => a !== area);
      return cur.length >= 4 ? [...cur.slice(1), area] : [...cur, area];
    });
  }

  function loadRecentRun(run: RecentRun) {
    setPrompt(run.prompt); setType(run.type); setUseCase(run.useCase);
    setTargetModel(run.targetModel); setObjective(run.objective);
    setAudience(run.audience); setConstraints(run.constraints);
    setOutputFormat(run.outputFormat); setTone(run.tone);
    setLanguage(run.language); setFocusAreas(run.focusAreas as FocusArea[]);
    setResult(null); setError(null); setShowAdvanced(true);
  }

  async function analyze() {
    if (!prompt.trim() || prompt.trim().length < 10) {
      setError(classifyError('Prompt too short', 400));
      return;
    }
    setError(null); setLoading(true); setResult(null); setStep(1);

    try {
      const t1 = setTimeout(() => setStep(2), 1500);
      const t2 = setTimeout(() => setStep(3), 3200);

      const res = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt, type, useCase, targetModel, objective,
          audience, constraints, outputFormat, tone, language, focusAreas,
        }),
      });

      clearTimeout(t1); clearTimeout(t2);
      const data = await res.json();
      if (!res.ok) throw Object.assign(new Error(data.error || 'Something went wrong'), { status: res.status });

      setStep(4); setResult(data);

      const nextRun: RecentRun = {
        id: `${Date.now()}`,
        title: truncate(objective.trim() || prompt.trim() || useCaseLabel(useCase)),
        prompt, type, useCase, targetModel, objective, audience,
        constraints, outputFormat, tone, language, focusAreas,
        verdict: data.insights.verdict, delta: data.delta,
      };
      persistRuns([nextRun, ...recentRuns.filter(r => r.prompt !== nextRun.prompt)].slice(0, 6));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      const status = (err as any)?.status as number | undefined;
      setError(classifyError(msg, status));
    } finally { setLoading(false); }
  }

  const selectedType = PROMPT_TYPES.find(t => t.key === type) ?? PROMPT_TYPES[0];

  return (
    <section id="tool" className={styles.toolSection}>
      <div className={styles.toolShell}>
        <div className={styles.toolTop}>
          <div>
            <h3 className={styles.toolTitle}>{t('title')}</h3>
          </div>
          <span className={styles.toolBadge}>{t('badge')}</span>
        </div>

        <div className={styles.toolToolbar}>
          <button type="button" className={styles.inlineToggle} onClick={() => setShowAdvanced(c => !c)}>
            {showAdvanced ? t('hideControls') : t('showControls')}
          </button>
          <span className={styles.inlineHint}>
            {t('controlsHint')}
          </span>
        </div>

        {showAdvanced && (
          <StrategyControls
            useCase={useCase} setUseCase={setUseCase}
            targetModel={targetModel} setTargetModel={setTargetModel}
            objective={objective} setObjective={setObjective}
            constraints={constraints} setConstraints={setConstraints}
            focusAreas={focusAreas} toggleFocusArea={toggleFocusArea}
          />
        )}

        <RecentRunsPanel runs={recentRuns} onLoad={loadRecentRun} />

        <PromptInput
          type={type} setType={setType}
          prompt={prompt} setPrompt={setPrompt}
          loading={loading} onAnalyze={analyze}
          onLoadExample={() => setPrompt(selectedType.example)}
        />

        {error && <ErrorDisplay error={error} onRetry={analyze} />}
        <div aria-live="polite">{loading && <AnalysisProgress step={step} />}</div>

        {result && (
          <ErrorBoundary>
          <div className={styles.results} aria-live="polite">
            <ResultsSummary
              result={result} useCase={useCase}
              targetModel={targetModel} tone={tone} language={language}
            />
            <ScoreComparison original={result.original} optimized={result.optimized} />
            <OptimizedPrompt
              result={result} useCase={useCase}
              targetModel={targetModel} tone={tone} language={language}
            />
            <InsightsGrid insights={result.insights} />
            <BlueprintGrid items={result.insights.promptBlueprint} />
            <TestCasesGrid items={result.insights.testCases} />
            <IssuesStrengths data={result.original} />
          </div>
          </ErrorBoundary>
        )}
      </div>
    </section>
  );
}
