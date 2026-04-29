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
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.promptMeta}>
          <span className={styles.typePill}>{selectedType.label} prompt</span>
          <span className={styles.typeHelper}>{selectedType.helper}</span>
        </div>

        <textarea
          className={styles.textarea}
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          placeholder={selectedType.placeholder}
        />
      </div>

      <div className={styles.actions}>
        <button className={styles.btnPrimaryButton} onClick={onAnalyze} disabled={loading}>
          {loading ? 'Analyzing...' : 'Score & optimize prompt'}
        </button>
        <button className={styles.btnGhostButton} onClick={onLoadExample}>
          Load {selectedType.label.toLowerCase()} example
        </button>
        <span className={styles.charCount}>{prompt.length} chars</span>
      </div>
    </>
  );
}
