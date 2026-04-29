import styles from './ToolSection.module.css';
import { ScoreData } from './tool-types';

interface IssuesStrengthsProps {
  data: ScoreData;
}

export default function IssuesStrengths({ data }: IssuesStrengthsProps) {
  if (!data.issues?.length && !data.strengths?.length) return null;

  return (
    <div className={styles.notesWrap}>
      {data.issues?.length ? (
        <>
          <div className={styles.subSectionLabel}>Issues found</div>
          <div className={styles.tags}>
            {data.issues.map((issue, i) => (
              <span key={`${issue}-${i}`} className={`${styles.tag} ${styles.tagIssue}`}>
                Issue: {issue}
              </span>
            ))}
          </div>
        </>
      ) : null}
      {data.strengths?.length ? (
        <>
          <div className={styles.subSectionLabel} style={{ marginTop: data.issues?.length ? 16 : 0 }}>
            Strengths kept
          </div>
          <div className={styles.tags}>
            {data.strengths.map((s, i) => (
              <span key={`${s}-${i}`} className={`${styles.tag} ${styles.tagOk}`}>
                Strength: {s}
              </span>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
