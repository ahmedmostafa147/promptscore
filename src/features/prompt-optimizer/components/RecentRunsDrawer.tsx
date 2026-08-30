'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';

import { PROMPT_TYPE_ICONS } from '../lib/constants';
import { formatDelta } from '../lib/format';
import type { RecentRun } from '../lib/types';
import styles from './optimizer.module.css';

interface RecentRunsDrawerProps {
  runs: RecentRun[];
  isOpen: boolean;
  onLoad: (run: RecentRun) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export default function RecentRunsDrawer({
  runs,
  isOpen,
  onLoad,
  onDelete,
  onClearAll,
  onClose,
}: RecentRunsDrawerProps) {
  const t = useTranslations('Tool');

  // While the drawer is open: lock page scroll and close on Escape.
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className={styles.drawerOverlay} onClick={onClose}>
      <div
        className={styles.drawerContent}
        role="dialog"
        aria-modal="true"
        aria-label={t('recentRunsTitle')}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.drawerHeader}>
          <div className="flex flex-col gap-1 text-start">
            <span className={styles.subSectionLabel} style={{ marginBlockEnd: 0 }}>
              {t('recentRunsTitle')}
            </span>
            <span className={styles.recentHint}>{t('recentRunsHint')}</span>
          </div>

          <div className="flex items-center gap-2">
            {runs.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className={styles.drawerClear}
              >
                <span className="icon text-[15px]" aria-hidden>
                  delete_sweep
                </span>
                {t('clearHistory')}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className={styles.drawerClose}
              aria-label={t('closeHistory')}
            >
              <span className="icon text-[18px]" aria-hidden>
                close
              </span>
            </button>
          </div>
        </div>

        <div className={styles.drawerBody}>
          {runs.length === 0 ? (
            <div className={styles.drawerEmpty}>
              <span className="icon text-[40px] opacity-40" aria-hidden>
                history_toggle_off
              </span>
              <p>{t('noRecent')}</p>
            </div>
          ) : (
            <div className={styles.drawerList}>
              {runs.map((run) => (
                <div key={run.id} className={styles.recentCardWrapper}>
                  <button
                    type="button"
                    className={styles.recentCard}
                    onClick={() => {
                      onLoad(run);
                      onClose();
                    }}
                  >
                    <div className={styles.recentCardTop}>
                      <span className={styles.recentTypeIcon}>
                        <span className="icon text-[15px]" aria-hidden>
                          {PROMPT_TYPE_ICONS[run.form.type]}
                        </span>
                      </span>
                      <span
                        className={`${styles.deltaBadge} ${
                          run.result.delta > 0 ? styles.deltaPositive : styles.deltaNeutral
                        }`}
                      >
                        {formatDelta(run.result.delta)}
                      </span>
                    </div>

                    <strong className={styles.recentCardTitle} dir="auto">
                      {run.title}
                    </strong>

                    <div className={styles.recentCardScores} dir="auto">
                      <span>
                        {t('verdictLabel')}: {run.result.insights.verdict}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(run.id)}
                    className={styles.recentDeleteBtn}
                    aria-label={t('deleteRun')}
                  >
                    <span className="icon text-[15px]" aria-hidden>
                      close
                    </span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
