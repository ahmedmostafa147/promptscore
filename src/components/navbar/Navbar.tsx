'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import styles from './Navbar.module.css';

export default function Navbar() {
  const t = useTranslations('Navbar');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleLanguage = () => {
    const nextLocale = locale === 'en' ? 'ar' : 'en';
    const newPath = pathname.replace(`/${locale}`, `/${nextLocale}`);
    router.push(newPath || `/${nextLocale}`);
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };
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
        <button onClick={toggleTheme} className={styles.iconBtn} aria-label="Toggle theme">
          {mounted ? (theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />) : <Sun size={18} />}
        </button>
        <button onClick={toggleLanguage} className={styles.iconBtn} aria-label="Toggle language">
          {locale === 'en' ? 'عربي' : 'EN'}
        </button>
        <a href="#tool" className={styles.navCta}>
          {t('getStarted')} →
        </a>
      </div>
    </header>
  );
}
