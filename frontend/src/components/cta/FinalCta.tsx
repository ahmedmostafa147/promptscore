import { useTranslations } from 'next-intl';
import styles from './FinalCta.module.css';

export default function FinalCta() {
  const t = useTranslations('Cta');

  return (
    <section className={styles.cta}>
      <div>
        <span className={styles.eyebrow}>{t('eyebrow')}</span>
        <h2 className={styles.heading}>
          {t('heading')}
        </h2>
      </div>
      <a href="#tool" className={styles.btnPrimary}>
        {t('btn')}
      </a>
    </section>
  );
}
