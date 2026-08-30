import { useTranslations } from 'next-intl';
import { TOTAL_STEPS } from '../hooks/use-optimizer';
import styles from './optimizer.module.css';

const STEPS = Array.from({ length: TOTAL_STEPS }, (_, index) => index + 1);

export default function AnalysisProgress({ step }: { step: number }) {
  const t = useTranslations('Tool');

  return (
    <div className={styles.stepsWrap}>
      {STEPS.map((number) => (
        <div
          key={number}
          className={`${styles.stepItem} ${
            step === number ? styles.stepActive : step > number ? styles.stepDone : ''
          }`}
        >
          <div className={styles.stepNum}>{step > number ? '✓' : number}</div>
          <span>{t(`steps.${number}`)}</span>
        </div>
      ))}
    </div>
  );
}
