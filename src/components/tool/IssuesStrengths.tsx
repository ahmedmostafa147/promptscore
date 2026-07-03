import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';
import { ScoreData } from './tool-types';

interface IssuesStrengthsProps {
  data: ScoreData;
}

export default function IssuesStrengths({ data }: IssuesStrengthsProps) {
  const t = useTranslations('Tool.issuesStrengths');

  if (!data.issues?.length && !data.strengths?.length) return null;

  return (
    <div className={styles.notesWrap}>
      {data.issues?.length ? (
        <>
          <div className={styles.subSectionLabel}>{t('issuesFound')}</div>
          <div className={styles.tags}>
            {data.issues.map((issue, i) => (
              <span key={`${issue}-${i}`} className={`${styles.tag} ${styles.tagIssue}`}>
                {t('issue')}: <span dir="auto">{issue}</span>
              </span>
            ))}
          </div>
        </>
      ) : null}
      {data.strengths?.length ? (
        <>
          <div className={styles.subSectionLabel} style={{ marginTop: data.issues?.length ? 16 : 0 }}>
            {t('strengthsKept')}
          </div>
          <div className={styles.tags}>
            {data.strengths.map((s, i) => (
              <span key={`${s}-${i}`} className={`${styles.tag} ${styles.tagOk}`}>
                {t('strength')}: <span dir="auto">{s}</span>
              </span>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
