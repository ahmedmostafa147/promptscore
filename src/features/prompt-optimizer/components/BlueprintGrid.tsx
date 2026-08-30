import { useTranslations } from 'next-intl';
import type { PromptBlueprintItem } from '@/shared/prompt';
import styles from './optimizer.module.css';

export default function BlueprintGrid({ items }: { items: PromptBlueprintItem[] }) {
  const t = useTranslations('Tool.blueprintGrid');

  if (!items.length) return null;

  return (
    <div className={styles.notesWrap}>
      <div className={styles.subSectionLabel}>{t('title')}</div>
      <div className={styles.blueprintGrid}>
        {items.map((item) => (
          <article key={item.section} className={styles.blueprintCard} dir="auto">
            <h4>{item.section}</h4>
            <p>{item.purpose}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
