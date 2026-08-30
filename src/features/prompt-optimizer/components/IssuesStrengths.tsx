import { useTranslations } from 'next-intl';
import type { PromptAnalysis } from '@/shared/prompt';
import styles from './optimizer.module.css';

function TagList({
  items,
  label,
  variant,
}: {
  items: string[];
  label: string;
  /** CSS-module class names are optional under `noUncheckedIndexedAccess`. */
  variant: string | undefined;
}) {
  return (
    <div className={styles.tags}>
      {items.map((item, index) => (
        <span key={`${item}-${index}`} className={`${styles.tag} ${variant}`}>
          {label}: <span dir="auto">{item}</span>
        </span>
      ))}
    </div>
  );
}

export default function IssuesStrengths({ analysis }: { analysis: PromptAnalysis }) {
  const t = useTranslations('Tool.issuesStrengths');

  const hasIssues = analysis.issues.length > 0;
  const hasStrengths = analysis.strengths.length > 0;
  if (!hasIssues && !hasStrengths) return null;

  return (
    <div className={styles.notesWrap}>
      {hasIssues && (
        <>
          <div className={styles.subSectionLabel}>{t('issuesFound')}</div>
          <TagList items={analysis.issues} label={t('issue')} variant={styles.tagIssue} />
        </>
      )}
      {hasStrengths && (
        <>
          <div className={styles.subSectionLabel} style={{ marginTop: hasIssues ? 16 : 0 }}>
            {t('strengthsKept')}
          </div>
          <TagList items={analysis.strengths} label={t('strength')} variant={styles.tagOk} />
        </>
      )}
    </div>
  );
}
