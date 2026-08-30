import { useTranslations } from 'next-intl';
import type { PromptInsights } from '@/shared/prompt';
import styles from './optimizer.module.css';

function List({ items }: { items: string[] }) {
  return (
    <ul className={styles.insightList} dir="auto">
      {items.map((item, index) => (
        <li key={`${item}-${index}`}>{item}</li>
      ))}
    </ul>
  );
}

export default function InsightsGrid({ insights }: { insights: PromptInsights }) {
  const t = useTranslations('Tool.insightsGrid');

  return (
    <div className={styles.insightGrid}>
      <div className={styles.insightCard}>
        <div className={styles.subSectionLabel}>{t('recommendations')}</div>
        <List items={insights.recommendations} />
      </div>
      <div className={styles.insightCard}>
        <div className={styles.subSectionLabel}>{t('usageNotes')}</div>
        <List items={insights.usageNotes} />
      </div>
      <div className={styles.insightCard}>
        <div className={styles.subSectionLabel}>{t('bestFit')}</div>
        <div className={styles.dualList}>
          <div>
            <span className={styles.dualListLabel}>{t('idealFor')}</span>
            <List items={insights.idealFor} />
          </div>
          <div>
            <span className={styles.dualListLabel}>{t('watchOutFor')}</span>
            <List items={insights.watchOutFor} />
          </div>
        </div>
      </div>
    </div>
  );
}
