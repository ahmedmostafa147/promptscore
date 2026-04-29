import styles from './ToolSection.module.css';
import { PromptInsights } from './tool-types';

interface InsightsGridProps {
  insights: PromptInsights;
}

export default function InsightsGrid({ insights }: InsightsGridProps) {
  return (
    <div className={styles.insightGrid}>
      <div className={styles.insightCard}>
        <div className={styles.subSectionLabel}>Recommendations</div>
        <ul className={styles.insightList}>
          {insights.recommendations.map(item => <li key={item}>{item}</li>)}
        </ul>
      </div>
      <div className={styles.insightCard}>
        <div className={styles.subSectionLabel}>Usage notes</div>
        <ul className={styles.insightList}>
          {insights.usageNotes.map(item => <li key={item}>{item}</li>)}
        </ul>
      </div>
      <div className={styles.insightCard}>
        <div className={styles.subSectionLabel}>Best fit</div>
        <div className={styles.dualList}>
          <div>
            <span className={styles.dualListLabel}>Ideal for</span>
            <ul className={styles.insightList}>
              {insights.idealFor.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div>
            <span className={styles.dualListLabel}>Watch out for</span>
            <ul className={styles.insightList}>
              {insights.watchOutFor.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
