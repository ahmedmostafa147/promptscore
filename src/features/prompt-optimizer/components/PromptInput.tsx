'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { FocusArea, PromptType } from '@/shared/prompt';
import { PROMPT_MAX_LENGTH } from '@/shared/prompt';

import { PROMPT_TYPE_ICONS, PROMPT_TYPE_OPTIONS } from '../lib/constants';
import type { OptimizerForm } from '../lib/types';
import AdvancedOptions from './AdvancedOptions';
import styles from './optimizer.module.css';

/** Warn about the length cap only once it is actually in reach. */
const CHAR_WARN_RATIO = 0.9;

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

  const nearLimit = form.prompt.length > PROMPT_MAX_LENGTH * CHAR_WARN_RATIO;

  return (
    <div className={styles.composer}>
      <div className={styles.composerSheet}>
        <div className={styles.typeTabs} role="tablist" aria-label={t('promptTypeLabel')}>
          {PROMPT_TYPE_OPTIONS.map((type: PromptType) => (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={form.type === type}
              className={`${styles.typeTab} ${form.type === type ? styles.typeTabActive : ''}`}
              onClick={() => setField('type', type)}
            >
              <span className="icon text-[18px]" aria-hidden>
                {PROMPT_TYPE_ICONS[type]}
              </span>
              {t(`types.${type}.label`)}
            </button>
          ))}
        </div>

        <p className={styles.typeHelper}>{t(`types.${form.type}.helper`)}</p>

        <div className={styles.composerBody}>
          <textarea
            className={styles.textarea}
            dir={form.prompt ? 'auto' : 'rtl'}
            maxLength={PROMPT_MAX_LENGTH}
            aria-label={t('promptLabel')}
            placeholder={t(`types.${form.type}.placeholder`)}
            value={form.prompt}
            onChange={(event) => setField('prompt', event.target.value)}
          />
          <div
            className={`${styles.charCount} ${nearLimit ? styles.charCountNearLimit : ''}`}
            aria-live="polite"
          >
            {form.prompt.length} / {PROMPT_MAX_LENGTH}
          </div>
        </div>

        <div className={styles.composerFoot}>
          <div className={styles.composerTools}>
            <button type="button" onClick={onOpenHistory} className={styles.btnGhost}>
              <span className="icon text-[17px]" aria-hidden>
                restore
              </span>
              {t('historyBtn')}
            </button>

            <button
              type="button"
              onClick={() => setField('prompt', t(`types.${form.type}.example`))}
              className={styles.btnGhost}
            >
              <span className="icon text-[17px]" aria-hidden>
                draft
              </span>
              {t('loadExample')}
            </button>

            <button
              type="button"
              aria-expanded={showAdvanced}
              onClick={() => setShowAdvanced((value) => !value)}
              className={styles.btnGhost}
            >
              <span className="icon text-[17px]" aria-hidden>
                tune
              </span>
              {showAdvanced ? t('hideControls') : t('showControls')}
            </button>
          </div>

          <button type="button" onClick={onAnalyze} disabled={loading} className={styles.btnPrimary}>
            <span
              className={`icon icon-filled text-[19px] ${loading ? 'animate-spin' : ''}`}
              aria-hidden
            >
              {loading ? 'progress_activity' : 'stylus_note'}
            </span>
            {loading ? t('analyzing') : t('analyzeBtn')}
          </button>
        </div>

        {showAdvanced && (
          <div className={styles.controlsPanel}>
            <p className={styles.inlineHint}>{t('controlsHint')}</p>
            <AdvancedOptions form={form} setField={setField} toggleFocusArea={toggleFocusArea} />
          </div>
        )}
      </div>
    </div>
  );
}
