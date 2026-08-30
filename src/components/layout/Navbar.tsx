import styles from './Navbar.module.css';

export default function Navbar() {
  return (
    <header className={styles.nav}>
      <a href="#top" className={styles.brand}>
        <span className={styles.logoMark} aria-hidden="true">
          <span className={styles.logoCell} />
          <span className={styles.logoCell} />
          <span className={styles.logoCell} />
        </span>
        <span className={styles.brandText}>
          Prompt<span>Score</span>
        </span>
      </a>
    </header>
  );
}
