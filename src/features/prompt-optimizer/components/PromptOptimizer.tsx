'use client';

import { useCallback, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import styles from './optimizer.module.css';
import { useOptimizer } from '../hooks/use-optimizer';
import AnalysisDashboard from './AnalysisDashboard';
import AnalysisProgress from './AnalysisProgress';
import ErrorDisplay from './ErrorDisplay';
import PromptInput from './PromptInput';
import RecentRunsDrawer from './RecentRunsDrawer';

/** Entry point for the whole tool: owns layout, not behaviour. */
export default function PromptOptimizer() {
  const t = useTranslations('Tool.boundary');
  const resultsRef = useRef<HTMLDivElement>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const scrollToResults = useCallback(() => {
    // Deferred so the results node exists before we scroll to it.
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  const { form, setField, toggleFocusArea, loading, step, result, error, analyze, loadRun, history } =
    useOptimizer(scrollToResults);

  return (
    <div id="tool" className="w-full">
      <PromptInput
        form={form}
        setField={setField}
        toggleFocusArea={toggleFocusArea}
        loading={loading}
        onAnalyze={analyze}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <RecentRunsDrawer
        runs={history.runs}
        isOpen={historyOpen}
        onLoad={loadRun}
        onDelete={history.remove}
        onClearAll={history.clear}
        onClose={() => setHistoryOpen(false)}
      />

      {error && <ErrorDisplay error={error} onRetry={analyze} />}

      <div aria-live="polite">{loading && <AnalysisProgress step={step} />}</div>

      {result && (
        <div ref={resultsRef} className={styles.results} aria-live="polite">
          <ErrorBoundary title={t('title')} retryLabel={t('retry')}>
            <AnalysisDashboard result={result} />
          </ErrorBoundary>
        </div>
      )}
    </div>
  );
}
