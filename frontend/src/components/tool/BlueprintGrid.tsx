import styles from './ToolSection.module.css';
import { PromptBlueprintItem } from './tool-types';

interface BlueprintGridProps {
  items: PromptBlueprintItem[];
}

export default function BlueprintGrid({ items }: BlueprintGridProps) {
  return (
    <div className={styles.notesWrap}>
      <div className={styles.subSectionLabel}>Prompt blueprint</div>
      <div className={styles.blueprintGrid}>
        {items.map(item => (
          <article key={item.section} className={styles.blueprintCard}>
            <h4>{item.section}</h4>
            <p>{item.purpose}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
