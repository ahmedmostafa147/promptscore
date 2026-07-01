import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';

import { PromptType, FocusArea } from './tool-types';

interface StrategyControlsProps {
  useCase: string;
  setUseCase: (v: string) => void;
  targetModel: string;
  setTargetModel: (v: string) => void;
  objective: string;
  setObjective: (v: string) => void;
  constraints: string;
  setConstraints: (v: string) => void;
  focusAreas: FocusArea[];
  toggleFocusArea: (area: FocusArea) => void;
}

const USE_CASE_OPTIONS = [
  { value: 'general-assistant', label: 'General assistant' },
  { value: 'customer-support', label: 'Customer support' },
  { value: 'research-analysis', label: 'Research and analysis' },
  { value: 'coding-agent', label: 'Coding agent' },
  { value: 'marketing-copy', label: 'Marketing copy' },
  { value: 'image-generation', label: 'Image generation' },
  { value: 'video-generation', label: 'Video generation' },
] as const;

const MODEL_OPTIONS = ['ChatGPT / GPT-5', 'Claude', 'Gemini', 'Midjourney', 'Flux', 'Runway / Veo'] as const;

const FOCUS_AREAS = [
  { key: 'clarity' as const, label: 'Clarity' },
  { key: 'guardrails' as const, label: 'Guardrails' },
  { key: 'structure' as const, label: 'Structure' },
  { key: 'reasoning' as const, label: 'Reasoning' },
  { key: 'creativity' as const, label: 'Creativity' },
  { key: 'conversion' as const, label: 'Conversion' },
];

export default function StrategyControls(props: StrategyControlsProps) {
  const t = useTranslations('Tool');
  const {
    useCase, setUseCase, targetModel, setTargetModel,
    objective, setObjective,
    constraints, setConstraints,
    focusAreas, toggleFocusArea,
  } = props;

  return (
      <div className={styles.controlGrid}>
      <div className={styles.controlCard}>
        <label className={styles.fieldLabel} htmlFor="sc-useCase">{t('useCase')}</label>
        <select id="sc-useCase" className={styles.fieldSelect} value={useCase} onChange={e => setUseCase(e.target.value)}>
          {USE_CASE_OPTIONS.map(o => <option key={o.value} value={o.value}>{t(`useCases.${o.value}`)}</option>)}
        </select>
      </div>

      <div className={styles.controlCard}>
        <label className={styles.fieldLabel} htmlFor="sc-targetModel">{t('targetModel')}</label>
        <select id="sc-targetModel" className={styles.fieldSelect} value={targetModel} onChange={e => setTargetModel(e.target.value)}>
          {MODEL_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      <div className={`${styles.controlCard} ${styles.controlCardWide}`}>
        <label className={styles.fieldLabel} htmlFor="sc-objective">{t('objective')}</label>
        <textarea
          id="sc-objective"
          className={styles.fieldTextarea}
          value={objective}
          onChange={e => setObjective(e.target.value)}
          placeholder={t('objectivePlaceholder')}
        />
      </div>

      <div className={`${styles.controlCard} ${styles.controlCardWide}`}>
        <label className={styles.fieldLabel} htmlFor="sc-constraints">{t('constraints')}</label>
        <textarea
          id="sc-constraints"
          className={styles.fieldTextarea}
          value={constraints}
          onChange={e => setConstraints(e.target.value)}
          placeholder={t('constraintsPlaceholder')}
        />
      </div>

      <div className={`${styles.controlCard} ${styles.controlCardFull}`}>
        <label className={styles.fieldLabel} id="sc-focusLabel">{t('focusAreas')}</label>
        <div className={styles.focusWrap} role="group" aria-labelledby="sc-focusLabel">
          {FOCUS_AREAS.map(area => (
            <button
              key={area.key}
              type="button"
              className={`${styles.focusChip} ${focusAreas.includes(area.key) ? styles.focusChipActive : ''}`}
              onClick={() => toggleFocusArea(area.key)}
            >
              {t(`focusAreasList.${area.key}`)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
