import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';
import { PromptTestCase } from './tool-types';

interface TestCasesGridProps {
  items: PromptTestCase[];
}

export default function TestCasesGrid({ items }: TestCasesGridProps) {
  const t = useTranslations('Tool.testCasesGrid');

  return (
    <div className={styles.notesWrap}>
      <div className={styles.subSectionLabel}>{t('title')}</div>
      <div className={styles.testGrid}>
        {items.map(item => (
          <article key={item.title} className={styles.testCard} dir="auto">
            <h4>{item.title}</h4>
            <p><strong>{t('input')}:</strong> {item.input}</p>
            <p><strong>{t('expectedBehavior')}:</strong> {item.expectedBehavior}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
