import styles from './ToolSection.module.css';

import { PromptType, FocusArea } from './tool-types';

interface StrategyControlsProps {
  useCase: string;
  setUseCase: (v: string) => void;
  targetModel: string;
  setTargetModel: (v: string) => void;
  tone: string;
  setTone: (v: string) => void;
  language: string;
  setLanguage: (v: string) => void;
  objective: string;
  setObjective: (v: string) => void;
  audience: string;
  setAudience: (v: string) => void;
  outputFormat: string;
  setOutputFormat: (v: string) => void;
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
const TONE_OPTIONS = ['Professional', 'Analytical', 'Concise', 'Persuasive', 'Creative'] as const;
const LANGUAGE_OPTIONS = ['English', 'Arabic', 'Bilingual'] as const;

const FOCUS_AREAS = [
  { key: 'clarity' as const, label: 'Clarity' },
  { key: 'guardrails' as const, label: 'Guardrails' },
  { key: 'structure' as const, label: 'Structure' },
  { key: 'reasoning' as const, label: 'Reasoning' },
  { key: 'creativity' as const, label: 'Creativity' },
  { key: 'conversion' as const, label: 'Conversion' },
];

export default function StrategyControls(props: StrategyControlsProps) {
  const {
    useCase, setUseCase, targetModel, setTargetModel,
    tone, setTone, language, setLanguage,
    objective, setObjective, audience, setAudience,
    outputFormat, setOutputFormat, constraints, setConstraints,
    focusAreas, toggleFocusArea,
  } = props;

  return (
    <div className={styles.controlGrid}>
      <div className={styles.controlCard}>
        <label className={styles.fieldLabel}>Use case</label>
        <select className={styles.fieldSelect} value={useCase} onChange={e => setUseCase(e.target.value)}>
          {USE_CASE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className={styles.controlCard}>
        <label className={styles.fieldLabel}>Target model</label>
        <select className={styles.fieldSelect} value={targetModel} onChange={e => setTargetModel(e.target.value)}>
          {MODEL_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      <div className={styles.controlCard}>
        <label className={styles.fieldLabel}>Tone</label>
        <select className={styles.fieldSelect} value={tone} onChange={e => setTone(e.target.value)}>
          {TONE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      <div className={styles.controlCard}>
        <label className={styles.fieldLabel}>Language</label>
        <select className={styles.fieldSelect} value={language} onChange={e => setLanguage(e.target.value)}>
          {LANGUAGE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      <div className={`${styles.controlCard} ${styles.controlCardWide}`}>
        <label className={styles.fieldLabel}>Primary objective</label>
        <textarea
          className={styles.fieldTextarea}
          value={objective}
          onChange={e => setObjective(e.target.value)}
          placeholder="What outcome should the prompt drive?"
        />
      </div>

      <div className={styles.controlCard}>
        <label className={styles.fieldLabel}>Audience</label>
        <input className={styles.fieldInput} value={audience} onChange={e => setAudience(e.target.value)} placeholder="Who receives the output?" />
      </div>

      <div className={styles.controlCard}>
        <label className={styles.fieldLabel}>Output format</label>
        <input className={styles.fieldInput} value={outputFormat} onChange={e => setOutputFormat(e.target.value)} placeholder="JSON, bullets, table..." />
      </div>

      <div className={`${styles.controlCard} ${styles.controlCardWide}`}>
        <label className={styles.fieldLabel}>Must-have constraints</label>
        <textarea
          className={styles.fieldTextarea}
          value={constraints}
          onChange={e => setConstraints(e.target.value)}
          placeholder="What must the model avoid, include, or respect?"
        />
      </div>

      <div className={`${styles.controlCard} ${styles.controlCardFull}`}>
        <label className={styles.fieldLabel}>Optimization focus</label>
        <div className={styles.focusWrap}>
          {FOCUS_AREAS.map(area => (
            <button
              key={area.key}
              type="button"
              className={`${styles.focusChip} ${focusAreas.includes(area.key) ? styles.focusChipActive : ''}`}
              onClick={() => toggleFocusArea(area.key)}
            >
              {area.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
