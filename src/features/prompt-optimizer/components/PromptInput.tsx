'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { FocusArea, PromptType } from '@/shared/prompt';
import { PROMPT_MAX_LENGTH } from '@/shared/prompt';

import { PROMPT_TYPE_ICONS, PROMPT_TYPE_OPTIONS } from '../lib/constants';
import type { OptimizerForm } from '../lib/types';
import AdvancedOptions from './AdvancedOptions';
import styles from './optimizer.module.css';

interface PromptInputProps {
  form: OptimizerForm;
  setField: <K extends keyof OptimizerForm>(key: K, value: OptimizerForm[K]) => void;
  toggleFocusArea: (area: FocusArea) => void;
  loading: boolean;
  onAnalyze: () => void;
  onOpenHistory: () => void;
}

export default function PromptInput({
  form,
  setField,
  toggleFocusArea,
  loading,
  onAnalyze,
  onOpenHistory,
}: PromptInputProps) {
  const t = useTranslations('Tool');
  const [showAdvanced, setShowAdvanced] = useState(false);

  function selectType(type: PromptType) {
    setField('type', type);
  }

  return (
    <div className="relative max-w-3xl mx-auto mt-8 mb-16">
      <div className="glass-card rounded-[2rem] p-1 overflow-hidden relative">
        <div className="bg-surface-container-lowest/60 rounded-[1.8rem] p-6 md:p-8">
          <div className={styles.typeTabs} role="tablist" aria-label={t('promptTypeLabel')}>
            {PROMPT_TYPE_OPTIONS.map((type) => (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={form.type === type}
                className={`${styles.typeTab} ${form.type === type ? styles.typeTabActive : ''}`}
                onClick={() => selectType(type)}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {PROMPT_TYPE_ICONS[type]}
                </span>
                {t(`types.${type}.label`)}
              </button>
            ))}
          </div>

          <p className={styles.typeHelper}>{t(`types.${form.type}.helper`)}</p>

          <textarea
            className="w-full bg-transparent border-none focus:ring-0 text-on-surface font-body-base text-lg md:text-xl resize-none min-h-[180px] placeholder:text-on-surface-variant/30 text-start pt-4 px-2"
            dir={form.prompt ? 'auto' : 'rtl'}
            maxLength={PROMPT_MAX_LENGTH}
            aria-label={t('promptLabel')}
            placeholder={t(`types.${form.type}.placeholder`)}
            value={form.prompt}
            onChange={(event) => setField('prompt', event.target.value)}
          />

          <div className={styles.charCount} aria-live="polite">
            {form.prompt.length} / {PROMPT_MAX_LENGTH}
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between mt-6 pt-6 border-t border-outline-variant/10 gap-4">
            <div className="flex flex-wrap gap-3 justify-center">
              <button type="button" onClick={onOpenHistory} className={styles.btnGhostButton}>
                <span className="material-symbols-outlined text-[18px]">restore</span>
                {t('historyBtn')}
              </button>

              <button
                type="button"
                onClick={() => setField('prompt', t(`types.${form.type}.example`))}
                className={styles.btnGhostButton}
              >
                <span className="material-symbols-outlined text-[18px]">lightbulb</span>
                {t('loadExample')}
              </button>

              <button
                type="button"
                aria-expanded={showAdvanced}
                onClick={() => setShowAdvanced((value) => !value)}
                className={styles.btnGhostButton}
              >
                <span className="material-symbols-outlined text-[18px]">tune</span>
                {showAdvanced ? t('hideControls') : t('showControls')}
              </button>
            </div>

            <button
              type="button"
              onClick={onAnalyze}
              disabled={loading}
              className={`w-full md:w-auto text-on-primary font-bold px-10 py-4 rounded-xl flex items-center justify-center gap-3 transition-all ${
                loading
                  ? 'bg-surface-container-high opacity-70 cursor-not-allowed'
                  : 'bg-primary accent-glow hover:scale-[1.02] active:scale-95'
              }`}
            >
              <span
                className={`material-symbols-outlined ${loading ? 'animate-spin' : ''}`}
                style={loading ? undefined : { fontVariationSettings: "'FILL' 1" }}
              >
                {loading ? 'sync' : 'analytics'}
              </span>
              {loading ? t('analyzing') : t('analyzeBtn')}
            </button>
          </div>

          {showAdvanced && (
            <div className="mt-6 pt-6 border-t border-outline-variant/10">
              <p className={styles.inlineHint}>{t('controlsHint')}</p>
              <AdvancedOptions
                form={form}
                setField={setField}
                toggleFocusArea={toggleFocusArea}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
