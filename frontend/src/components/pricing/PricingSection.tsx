import { useTranslations } from 'next-intl';
import styles from './PricingSection.module.css';

export default function PricingSection() {
  const t = useTranslations('Pricing');

  return (
    <section id="pricing" className={styles.section}>
      <span className={styles.eyebrow}>{t('eyebrow')}</span>
      <h2 className={styles.heading}>{t('heading')}</h2>
      <p className={styles.subtitle}>{t('subtitle')}</p>

      <div className={styles.grid}>
        <article className={`${styles.card} ${styles.cardFeatured}`}>
          <div>
            <span className={styles.tier}>{t('freeTier')}</span>
            <strong className={styles.price}>{t('freePrice')}</strong>
            <span className={styles.note}>{t('freeNote')}</span>
          </div>
          <div className={styles.points}>
            <div className={styles.point}>{t('free1')}</div>
            <div className={styles.point}>{t('free2')}</div>
            <div className={styles.point}>{t('free3')}</div>
            <div className={styles.point}>{t('free4')}</div>
          </div>
          <a href="#tool" className={styles.btnPrimary}>{t('freeCta')}</a>
        </article>

        <article className={styles.card}>
          <div>
            <span className={styles.tier}>{t('proTier')}</span>
            <strong className={styles.price}>{t('proPrice')}</strong>
            <span className={styles.note}>{t('proNote')}</span>
          </div>
          <div className={styles.points}>
            <div className={styles.point}>{t('pro1')}</div>
            <div className={styles.point}>{t('pro2')}</div>
            <div className={styles.point}>{t('pro3')}</div>
            <div className={styles.point}>{t('pro4')}</div>
          </div>
          <a href="#tool" className={styles.btnGhost}>{t('proCta')}</a>
        </article>
      </div>
    </section>
  );
}
