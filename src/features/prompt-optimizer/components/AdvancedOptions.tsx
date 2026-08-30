'use client';

import { useTranslations } from 'next-intl';
import type { FocusArea } from '@/shared/prompt';

import {
  FOCUS_AREA_OPTIONS,
  LANGUAGE_OPTIONS,
  OUTPUT_FORMAT_OPTIONS,
  TARGET_MODEL_OPTIONS,
  TONE_OPTIONS,
  USE_CASE_OPTIONS,
} from '../lib/constants';
import type { OptimizerForm } from '../lib/types';
import styles from './optimizer.module.css';

interface AdvancedOptionsProps {
  form: OptimizerForm;
  setField: <K extends keyof OptimizerForm>(key: K, value: OptimizerForm[K]) => void;
  toggleFocusArea: (area: FocusArea) => void;
}

/**
 * Optional tuning controls. Every value here is forwarded to the API and woven
 * into the prompt templates, which is why the select values stay in English
 * while their labels come from the message catalogue.
 */
export default function AdvancedOptions({ form, setField, toggleFocusArea }: AdvancedOptionsProps) {
  const t = useTranslations('Tool');

  return (
    <div className={styles.controlGrid}>
      <label className={styles.controlCard}>
        <span className={styles.fieldLabel}>{t('useCase')}</span>
        <select
          className={styles.fieldSelect}
          value={form.useCase}
          onChange={(event) => setField('useCase', event.target.value as OptimizerForm['useCase'])}
        >
          {USE_CASE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {t(`useCases.${option}`)}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.controlCard}>
        <span className={styles.fieldLabel}>{t('targetModel')}</span>
        <select
          className={styles.fieldSelect}
          value={form.targetModel}
          onChange={(event) => setField('targetModel', event.target.value)}
        >
          {TARGET_MODEL_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.controlCard}>
        <span className={styles.fieldLabel}>{t('tone')}</span>
        <select
          className={styles.fieldSelect}
          value={form.tone}
          onChange={(event) => setField('tone', event.target.value)}
        >
          {TONE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {t(`tones.${option}`)}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.controlCard}>
        <span className={styles.fieldLabel}>{t('language')}</span>
        <select
          className={styles.fieldSelect}
          value={form.language}
          onChange={(event) => setField('language', event.target.value)}
        >
          {LANGUAGE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {t(`languages.${option}`)}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.controlCardWide}>
        <span className={styles.fieldLabel}>{t('outputFormat')}</span>
        <select
          className={styles.fieldSelect}
          value={form.outputFormat}
          onChange={(event) => setField('outputFormat', event.target.value)}
        >
          {OUTPUT_FORMAT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {t(`outputFormats.${option}`)}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.controlCardWide}>
        <span className={styles.fieldLabel}>{t('audience')}</span>
        <input
          className={styles.fieldInput}
          dir="auto"
          value={form.audience}
          placeholder={t('audiencePlaceholder')}
          onChange={(event) => setField('audience', event.target.value)}
        />
      </label>

      <label className={styles.controlCardFull}>
        <span className={styles.fieldLabel}>{t('objective')}</span>
        <input
          className={styles.fieldInput}
          dir="auto"
          value={form.objective}
          placeholder={t('objectivePlaceholder')}
          onChange={(event) => setField('objective', event.target.value)}
        />
      </label>

      <label className={styles.controlCardFull}>
        <span className={styles.fieldLabel}>{t('constraints')}</span>
        <textarea
          className={styles.fieldTextarea}
          dir="auto"
          rows={2}
          value={form.constraints}
          placeholder={t('constraintsPlaceholder')}
          onChange={(event) => setField('constraints', event.target.value)}
        />
      </label>

      <fieldset className={styles.controlCardFull}>
        <legend className={styles.fieldLabel}>{t('focusAreas')}</legend>
        <div className={styles.focusWrap}>
          {FOCUS_AREA_OPTIONS.map((area) => {
            const active = form.focusAreas.includes(area);
            return (
              <button
                key={area}
                type="button"
                aria-pressed={active}
                className={`${styles.focusChip} ${active ? styles.focusChipActive : ''}`}
                onClick={() => toggleFocusArea(area)}
              >
                {t(`focusAreasList.${area}`)}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
