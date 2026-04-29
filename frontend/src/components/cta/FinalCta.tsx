import styles from './FinalCta.module.css';

export default function FinalCta() {
  return (
    <section className={styles.cta}>
      <div>
        <span className={styles.eyebrow}>Ready to ship stronger prompts?</span>
        <h2 className={styles.heading}>
          Score your first prompt in 30 seconds. No signup required.
        </h2>
      </div>
      <a href="#tool" className={styles.btnPrimary}>
        Open the optimizer →
      </a>
    </section>
  );
}
