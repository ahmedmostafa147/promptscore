import styles from './HeroSection.module.css';

export default function HeroSection() {
  return (
    <section id="top" className={styles.hero}>
      <span className={styles.eyebrow}>Built for AI teams shipping to production</span>

      <h1 className={styles.title}>
        Score, diagnose, and fix your prompts before they ship.
      </h1>

      <p className={styles.subtitle}>
        PromptScore evaluates your prompt across 6 quality dimensions, rewrites it
        with strategy controls, and generates validation test cases — in one workflow.
      </p>

      <div className={styles.actions}>
        <a href="#tool" className={styles.btnPrimary}>
          Score your first prompt — free
        </a>
        <a href="#methodology" className={styles.btnGhost}>
          See how scoring works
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
