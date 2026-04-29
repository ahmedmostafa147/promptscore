import styles from './ToolSection.module.css';

interface AnalysisProgressProps {
  step: number;
}

const STEP_LABELS = ['Scoring original', 'Rewriting', 'Scoring optimized'];

export default function AnalysisProgress({ step }: AnalysisProgressProps) {
  return (
    <div className={styles.stepsWrap}>
      {STEP_LABELS.map((label, i) => (
        <div
          key={label}
          className={`${styles.stepItem} ${step === i + 1 ? styles.stepActive : step > i + 1 ? styles.stepDone : ''}`}
        >
          <div className={styles.stepNum}>{step > i + 1 ? '✓' : i + 1}</div>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
