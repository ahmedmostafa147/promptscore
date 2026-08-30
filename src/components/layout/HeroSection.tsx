import { useTranslations } from 'next-intl';
import { SCORE_KEYS } from '@/shared/prompt';
import styles from './HeroSection.module.css';

export default function HeroSection() {
  const t = useTranslations('Hero');
  const tDims = useTranslations('Tool.dims');

  return (
    <section className={styles.hero}>
      <span className={styles.eyebrow}>{t('eyebrow')}</span>

      <h1 className={styles.title}>
        {t('title')} <span className={styles.titleAccent}>{t('titleHighlight')}</span>
      </h1>

      <p className={styles.subtitle}>{t('subtitle')}</p>

      {/* The measure itself, stated up front. */}
      <div className={styles.rubric}>
        {SCORE_KEYS.map((key) => (
          <span key={key} className={styles.rubricItem}>
            {tDims(key)}
          </span>
        ))}
      </div>
    </section>
  );
}
