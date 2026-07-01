import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';
import { PromptType, PROMPT_TYPES } from './tool-types';

interface PromptInputProps {
  type: PromptType;
  setType: (t: PromptType) => void;
  prompt: string;
  setPrompt: (v: string) => void;
  loading: boolean;
  onAnalyze: () => void;
  onLoadExample: () => void;
}

export default function PromptInput({
  type, setType, prompt, setPrompt,
  loading, onAnalyze, onLoadExample,
}: PromptInputProps) {
  const t = useTranslations('Tool');
  const selectedType = PROMPT_TYPES.find(t => t.key === type) ?? PROMPT_TYPES[0];

  return (
    <>
      <div className={styles.promptBox}>
        <div className={styles.promptBoxHeader}>
          <div className={styles.promptFile}>
            <span className={`${styles.dot} ${styles.r}`} />
            <span className={`${styles.dot} ${styles.y}`} />
            <span className={`${styles.dot} ${styles.g}`} />
            <span className={styles.fileName}>{selectedType.fileName}</span>
          </div>
          <div className={styles.typeTabs} role="tablist" aria-label="Prompt type">
            {PROMPT_TYPES.map(option => (
              <button
                key={option.key}
                type="button"
                role="tab"
                aria-selected={type === option.key}
                className={`${styles.typeTab} ${type === option.key ? styles.typeTabActive : ''}`}
                onClick={() => setType(option.key)}
              >
                {t(`types.${option.key}.label`)}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.promptMeta}>
          <span className={styles.typePill}>{t(`types.${selectedType.key}.label`)}</span>
          <span className={styles.typeHelper}>{t(`types.${selectedType.key}.helper`)}</span>
        </div>

        <textarea
          className={styles.textarea}
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          placeholder={t(`types.${selectedType.key}.placeholder`)}
          aria-label={t(`types.${selectedType.key}.label`) + ' prompt input'}
        />
      </div>

      <div className={styles.actions}>
        <button className={styles.btnPrimaryButton} onClick={onAnalyze} disabled={loading}>
          {loading ? t('analyzing') : t('analyzeBtn')}
        </button>
        <button className={styles.btnGhostButton} onClick={() => {
          setPrompt(t(`types.${selectedType.key}.example`));
          onLoadExample();
        }}>
          {t('loadExample', { type: t(`types.${selectedType.key}.label`) })}
        </button>
        <span className={styles.charCount}>{prompt.length} chars</span>
      </div>
    </>
  );
}
