'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { PROMPT_MIN_LENGTH, type FocusArea, type OptimizationResult } from '@/shared/prompt';
import { MAX_FOCUS_AREAS } from '@/shared/prompt';

import { OptimizeError, optimizePrompt } from '../lib/api';
import { classifyError, type ClassifiedError } from '../lib/errors';
import { truncate } from '../lib/format';
import type { OptimizerForm, RecentRun } from '../lib/types';
import { useRecentRuns, type UseRecentRuns } from './use-recent-runs';

const INITIAL_FORM: OptimizerForm = {
  prompt: '',
  type: 'text',
  useCase: 'general-assistant',
  targetModel: 'ChatGPT / GPT-5',
  objective: '',
  audience: '',
  constraints: '',
  outputFormat: 'Short answer with bullets',
  tone: 'Professional',
  language: 'Arabic',
  focusAreas: ['clarity', 'guardrails'],
};

/** The pipeline has three visible stages; timings approximate real durations. */
export const TOTAL_STEPS = 3;
const STEP_DELAYS_MS = [1_500, 3_200];

export interface UseOptimizer {
  form: OptimizerForm;
  setField: <K extends keyof OptimizerForm>(key: K, value: OptimizerForm[K]) => void;
  toggleFocusArea: (area: FocusArea) => void;
  loading: boolean;
  step: number;
  result: OptimizationResult | null;
  error: ClassifiedError | null;
  analyze: () => void;
  loadRun: (run: RecentRun) => void;
  history: UseRecentRuns;
}

export function useOptimizer(onResult?: () => void): UseOptimizer {
  const [form, setForm] = useState<OptimizerForm>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [error, setError] = useState<ClassifiedError | null>(null);

  const history = useRecentRuns();
  const requestRef = useRef<AbortController | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  // Abort any in-flight request when the component unmounts.
  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const setField = useCallback(
    <K extends keyof OptimizerForm>(key: K, value: OptimizerForm[K]) => {
      setForm((previous) => ({ ...previous, [key]: value }));
    },
    [],
  );

  /**
   * Focus areas behave like a bounded multi-select: at least one stays
   * selected, and choosing a third evicts the oldest.
   */
  const toggleFocusArea = useCallback((area: FocusArea) => {
    setForm((previous) => {
      const current = previous.focusAreas;
      if (current.includes(area)) {
        return current.length === 1
          ? previous
          : { ...previous, focusAreas: current.filter((item) => item !== area) };
      }
      const next =
        current.length >= MAX_FOCUS_AREAS ? [...current.slice(1), area] : [...current, area];
      return { ...previous, focusAreas: next };
    });
  }, []);

  const analyze = useCallback(() => {
    const prompt = form.prompt.trim();
    if (prompt.length < PROMPT_MIN_LENGTH) {
      setError(classifyError(400, `Prompt must be at least ${PROMPT_MIN_LENGTH} characters`));
      return;
    }

    requestRef.current?.abort();
    clearTimers();

    const controller = new AbortController();
    requestRef.current = controller;

    setError(null);
    setResult(null);
    setLoading(true);
    setStep(1);

    timersRef.current = STEP_DELAYS_MS.map((delay, index) =>
      setTimeout(() => setStep(index + 2), delay),
    );

    void (async () => {
      try {
        const payload = await optimizePrompt({ ...form, prompt }, controller.signal);
        clearTimers();
        setStep(TOTAL_STEPS);
        setResult(payload);

        history.add({
          id: crypto.randomUUID(),
          title: truncate(form.objective.trim() || prompt),
          createdAt: Date.now(),
          form: { ...form, prompt },
          result: payload,
        });

        onResult?.();
      } catch (caught) {
        if (controller.signal.aborted) return;
        clearTimers();
        setError(
          caught instanceof OptimizeError
            ? caught.classified
            : classifyError(undefined, 'unexpected error'),
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
  }, [form, history, clearTimers, onResult]);

  const loadRun = useCallback(
    (run: RecentRun) => {
      requestRef.current?.abort();
      clearTimers();
      setForm(run.form);
      setResult(run.result);
      setError(null);
      setLoading(false);
      onResult?.();
    },
    [clearTimers, onResult],
  );

  return { form, setField, toggleFocusArea, loading, step, result, error, analyze, loadRun, history };
}
