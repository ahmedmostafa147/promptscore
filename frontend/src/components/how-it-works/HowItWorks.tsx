import styles from './HowItWorks.module.css';

const STEPS = [
  { num: '01', title: 'Configure', text: 'Set the use case, target model, tone, and constraints.' },
  { num: '02', title: 'Analyze', text: 'PromptScore scores 6 dimensions, rewrites, and generates a prompt package.' },
  { num: '03', title: 'Validate', text: 'Compare the delta, review the blueprint, and run test cases.' },
];

export default function HowItWorks() {
  return (
    <section id="how" className={styles.section}>
      <span className={styles.eyebrow}>How PromptScore works</span>
      <h2 className={styles.heading}>Define, optimize, validate.</h2>

      <div className={styles.stepsRow}>
        {STEPS.map(step => (
          <article key={step.num} className={styles.stepCard}>
            <div className={styles.stepNum}>{step.num}</div>
            <h3 className={styles.stepTitle}>{step.title}</h3>
            <p className={styles.stepText}>{step.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
