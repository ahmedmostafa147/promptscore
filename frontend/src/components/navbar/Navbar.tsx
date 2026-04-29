import styles from './Navbar.module.css';

export default function Navbar() {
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

      <nav className={styles.navLinks}>
        <a href="#tool">Tool</a>
        <a href="#methodology">Methodology</a>
        <a href="#pricing">Pricing</a>
      </nav>

      <a href="#tool" className={styles.navCta}>
        Score a prompt free →
      </a>
    </header>
  );
}
