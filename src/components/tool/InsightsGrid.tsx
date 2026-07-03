import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';
import { PromptInsights } from './tool-types';

interface InsightsGridProps {
  insights: PromptInsights;
}

export default function InsightsGrid({ insights }: InsightsGridProps) {
  const t = useTranslations('Tool.insightsGrid');

  return (
    <div className={styles.insightGrid}>
      <div className={styles.insightCard}>
        <div className={styles.subSectionLabel}>{t('recommendations')}</div>
        <ul className={styles.insightList} dir="auto">
          {insights.recommendations.map(item => <li key={item}>{item}</li>)}
        </ul>
      </div>
      <div className={styles.insightCard}>
        <div className={styles.subSectionLabel}>{t('usageNotes')}</div>
        <ul className={styles.insightList} dir="auto">
          {insights.usageNotes.map(item => <li key={item}>{item}</li>)}
        </ul>
      </div>
      <div className={styles.insightCard}>
        <div className={styles.subSectionLabel}>{t('bestFit')}</div>
        <div className={styles.dualList}>
          <div>
            <span className={styles.dualListLabel}>{t('idealFor')}</span>
            <ul className={styles.insightList} dir="auto">
              {insights.idealFor.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div>
            <span className={styles.dualListLabel}>{t('watchOutFor')}</span>
            <ul className={styles.insightList} dir="auto">
              {insights.watchOutFor.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
