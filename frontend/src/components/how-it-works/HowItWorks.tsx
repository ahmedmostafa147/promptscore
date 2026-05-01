import { useTranslations } from 'next-intl';
import styles from './HowItWorks.module.css';

export default function HowItWorks() {
  const t = useTranslations('How');

  const STEPS = [
    { num: t('step1Num'), title: t('step1Title'), text: t('step1Text') },
    { num: t('step2Num'), title: t('step2Title'), text: t('step2Text') },
    { num: t('step3Num'), title: t('step3Title'), text: t('step3Text') },
  ];

  return (
    <section id="how" className={styles.section}>
      <span className={styles.eyebrow}>{t('eyebrow')}</span>
      <h2 className={styles.heading}>{t('heading')}</h2>

      <div className={styles.stepsRow}>
        {STEPS.map(step => (
          <article key={step.num} className={styles.stepCard}>
            <div className={styles.stepNum}>{step.num}</div>
            <h3 className={styles.stepTitle}>{step.title}</h3>
            <p className={styles.stepText}>{step.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
