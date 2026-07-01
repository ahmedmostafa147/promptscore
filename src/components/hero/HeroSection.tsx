import { useTranslations } from 'next-intl';
import styles from './HeroSection.module.css';

export default function HeroSection() {
  const t = useTranslations('Hero');

  return (
    <section id="top" className={styles.hero}>
      <span className={styles.eyebrow}>{t('badge')}</span>

      <h1 className={styles.title}>
        {t('title')} <span style={{color: 'var(--accent2)'}}>{t('titleHighlight')}</span> {t('titleEnd')}
      </h1>

      <p className={styles.subtitle}>
        {t('subtitle')}
      </p>

      <div className={styles.actions}>
        <a href="#tool" className={styles.btnPrimary}>
          {t('cta')}
        </a>
        <a href="#methodology" className={styles.btnGhost}>
          {t('ctaSub')}
        </a>
      </div>

      <div className={styles.trustBadges}>
        <span>✦ 6 quality dimensions</span>
        <span className={styles.dot}>·</span>
        <span>8 strategy controls</span>
        <span className={styles.dot}>·</span>
        <span>3 test cases per run</span>
      </div>
    </section>
  );
}
