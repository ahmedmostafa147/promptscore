import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';

interface AnalysisProgressProps {
  step: number;
}

const STEP_LABELS = ['1', '2', '3'];

export default function AnalysisProgress({ step }: AnalysisProgressProps) {
  const t = useTranslations('Tool');
  
  return (
    <div className={styles.stepsWrap}>
      {STEP_LABELS.map((label, i) => (
        <div
          key={label}
          className={`${styles.stepItem} ${step === i + 1 ? styles.stepActive : step > i + 1 ? styles.stepDone : ''}`}
        >
          <div className={styles.stepNum}>{step > i + 1 ? '✓' : i + 1}</div>
          <span>{t(`steps.${label}`)}</span>
        </div>
      ))}
    </div>
  );
}
