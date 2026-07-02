'use client';

import { useTranslations } from 'next-intl';
import styles from './Navbar.module.css';

export default function Navbar() {
  const t = useTranslations('Navbar');

  return (
    <header className={styles.nav}>
      <a href="#top" className={styles.brand}>
        <span className={styles.logoMark} aria-hidden="true">
          <span className={styles.logoCore} />
          <span className={styles.logoRing} />
        </span>
        <span className={styles.brandText}>
          Prompt<span>Score</span>
        </span>
      </a>

      <nav className={styles.navLinks} aria-label="Main navigation">
        <a href="#tool">{t('product')}</a>
      </nav>

      <div className={styles.navActions}>
        <a href="#tool" className={styles.navCta}>
          {t('getStarted')} &larr;
        </a>
      </div>
    </header>
  );
}
