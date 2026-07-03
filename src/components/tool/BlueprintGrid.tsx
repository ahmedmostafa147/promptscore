import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';
import { PromptBlueprintItem } from './tool-types';

interface BlueprintGridProps {
  items: PromptBlueprintItem[];
}

export default function BlueprintGrid({ items }: BlueprintGridProps) {
  const t = useTranslations('Tool.blueprintGrid');

  return (
    <div className={styles.notesWrap}>
      <div className={styles.subSectionLabel}>{t('title')}</div>
      <div className={styles.blueprintGrid}>
        {items.map(item => (
          <article key={item.section} className={styles.blueprintCard} dir="auto">
            <h4>{item.section}</h4>
            <p>{item.purpose}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
