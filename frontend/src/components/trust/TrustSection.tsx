import styles from './TrustSection.module.css';

const DIMENSIONS = [
  { icon: '◎', title: 'Clarity', desc: 'Is the instruction unambiguous? Can the model parse the intent without guessing?' },
  { icon: '⊕', title: 'Specificity', desc: 'Does the prompt define scope, constraints, and expected output format?' },
  { icon: '⛊', title: 'Constraints', desc: 'Are guardrails, boundaries, and safety rules explicitly stated?' },
  { icon: '◈', title: 'Context', desc: 'Does the prompt provide enough background for the model to reason correctly?' },
  { icon: '⚑', title: 'Edge safety', desc: 'Does the prompt handle edge cases, ambiguity, and adversarial inputs?' },
  { icon: '⚡', title: 'Token efficiency', desc: 'Is the prompt concise without sacrificing instruction quality?' },
];

const BEFORE_BARS = [
  { name: 'Clarity', pct: 28 },
  { name: 'Specificity', pct: 18 },
  { name: 'Constraints', pct: 10 },
  { name: 'Context', pct: 22 },
];

const AFTER_BARS = [
  { name: 'Clarity', pct: 88 },
  { name: 'Specificity', pct: 82 },
  { name: 'Constraints', pct: 78 },
  { name: 'Context', pct: 90 },
];

export default function TrustSection() {
  return (
    <section id="methodology" className={styles.section}>
      <span className={styles.eyebrow}>Why trust the score</span>
      <h2 className={styles.heading}>Evidence-based scoring, not subjective opinion.</h2>
      <p className={styles.subtitle}>
        Every prompt is evaluated across 6 quality dimensions derived from
        production prompt engineering best practices.
      </p>

      <div className={styles.dimGrid}>
        {DIMENSIONS.map(dim => (
          <article key={dim.title} className={styles.dimCard}>
            <div className={styles.dimIcon}>{dim.icon}</div>
            <h3 className={styles.dimTitle}>{dim.title}</h3>
            <p className={styles.dimDesc}>{dim.desc}</p>
          </article>
        ))}
      </div>

      <div className={styles.demoWrap}>
        <div className={styles.demoHeader}>
          <span className={styles.demoLabel}>Before → After demo</span>
          <span className={styles.demoDelta}>+5.5 score improvement</span>
        </div>
        <div className={styles.demoGrid}>
          <div className={styles.demoPanel}>
            <div className={styles.demoPanelLabel}>Before</div>
            <div className={styles.demoScore} style={{ color: '#f87171' }}>3.2</div>
            <p className={styles.demoPrompt}>&quot;Write me a support email&quot;</p>
            <div className={styles.barRow}>
              {BEFORE_BARS.map(b => (
                <div key={b.name} className={styles.barItem}>
                  <span className={styles.barName}>{b.name}</span>
                  <div className={styles.barTrack}>
                    <div className={`${styles.barFill} ${styles.barFillWeak}`} style={{ width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`${styles.demoPanel} ${styles.demoPanelAccent}`}>
            <div className={styles.demoPanelLabel}>After</div>
            <div className={styles.demoScore} style={{ color: '#4adeaa' }}>8.7</div>
            <p className={styles.demoPrompt}>
              &quot;Draft a professional support email for a delayed order.
              Tone: empathetic. Include: apology, ETA, compensation offer.
              Max 150 words. Do not blame logistics partner.&quot;
            </p>
            <div className={styles.barRow}>
              {AFTER_BARS.map(b => (
                <div key={b.name} className={styles.barItem}>
                  <span className={styles.barName}>{b.name}</span>
                  <div className={styles.barTrack}>
                    <div className={styles.barFill} style={{ width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
