import styles from './ToolSection.module.css';
import { PromptTestCase } from './tool-types';

interface TestCasesGridProps {
  items: PromptTestCase[];
}

export default function TestCasesGrid({ items }: TestCasesGridProps) {
  return (
    <div className={styles.notesWrap}>
      <div className={styles.subSectionLabel}>Validation test cases</div>
      <div className={styles.testGrid}>
        {items.map(item => (
          <article key={item.title} className={styles.testCard}>
            <h4>{item.title}</h4>
            <p><strong>Input:</strong> {item.input}</p>
            <p><strong>Expected:</strong> {item.expectedBehavior}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
