import { useTranslations } from 'next-intl';
import type { PromptTestCase } from '@/shared/prompt';
import styles from './optimizer.module.css';

export default function TestCasesGrid({ items }: { items: PromptTestCase[] }) {
  const t = useTranslations('Tool.testCasesGrid');

  if (!items.length) return null;

  return (
    <div className={styles.notesWrap}>
      <div className={styles.subSectionLabel}>{t('title')}</div>
      <div className={styles.testGrid}>
        {items.map((item) => (
          <article key={item.title} className={styles.testCard} dir="auto">
            <h4>{item.title}</h4>
            <p>
              <strong>{t('input')}:</strong> {item.input}
            </p>
            <p>
              <strong>{t('expectedBehavior')}:</strong> {item.expectedBehavior}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
