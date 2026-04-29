import styles from './PricingSection.module.css';

export default function PricingSection() {
  return (
    <section id="pricing" className={styles.section}>
      <span className={styles.eyebrow}>Pricing</span>
      <h2 className={styles.heading}>Start free. Scale when ready.</h2>
      <p className={styles.subtitle}>Full optimizer access during beta. Team features coming soon.</p>

      <div className={styles.grid}>
        <article className={`${styles.card} ${styles.cardFeatured}`}>
          <div>
            <span className={styles.tier}>Free Beta</span>
            <strong className={styles.price}>$0</strong>
            <span className={styles.note}>Available now</span>
          </div>
          <div className={styles.points}>
            <div className={styles.point}>Prompt optimizer for text, image, and video</div>
            <div className={styles.point}>Advanced strategy controls</div>
            <div className={styles.point}>Blueprint, recommendations, and test cases</div>
            <div className={styles.point}>Local recent-run history and report export</div>
          </div>
          <a href="#tool" className={styles.btnPrimary}>Start scoring prompts</a>
        </article>

        <article className={styles.card}>
          <div>
            <span className={styles.tier}>Pro & Team</span>
            <strong className={styles.price}>Soon</strong>
            <span className={styles.note}>Planned next</span>
          </div>
          <div className={styles.points}>
            <div className={styles.point}>Saved prompt libraries across devices</div>
            <div className={styles.point}>Project-level scoring rubrics</div>
            <div className={styles.point}>Review flows, versioning, and collaboration</div>
            <div className={styles.point}>Analytics, governance, and shared reports</div>
          </div>
          <a href="#tool" className={styles.btnGhost}>Join the waitlist</a>
        </article>
      </div>
    </section>
  );
}
