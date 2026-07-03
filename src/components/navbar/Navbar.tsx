'use client';

import styles from './Navbar.module.css';

export default function Navbar() {

  return (
    <header className={styles.navHeader}>
      <div className={styles.navContainer}>
        <a href="#top" className={styles.brand}>
          <span className={styles.logoMark} aria-hidden="true">
            <span className={styles.logoCore} />
            <span className={styles.logoRing} />
          </span>
          <span className={styles.brandText}>
            Prompt<span>Score</span>
          </span>
        </a>
      </div>
    </header>
  );
}
