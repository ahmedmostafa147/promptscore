import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import styles from './ToolSection.module.css';
import { RecentRun } from './tool-types';

interface RecentRunsProps {
  runs: RecentRun[];
  onLoad: (run: RecentRun) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function RecentRuns({ 
  runs, onLoad, onDelete, onClearAll, isOpen, onClose 
}: RecentRunsProps) {
  const t = useTranslations('Tool');

  // Disable page body scrolling when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className={styles.drawerOverlay} onClick={onClose}>
      <div 
        className={styles.drawerContent} 
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.drawerHeader}>
          <div className="flex flex-col gap-1 text-start">
            <span className={styles.subSectionLabel}>{t('recentRunsTitle')}</span>
            <span className={styles.recentHint}>{t('recentRunsHint')}</span>
          </div>
          
          <div className="flex items-center gap-2">
            {runs.length > 0 && (
              <button 
                onClick={onClearAll}
                className="flex items-center gap-1 text-xs text-error/70 hover:text-error transition-colors px-3 py-1.5 rounded-full hover:bg-error/5 font-label-code"
              >
                <span className="material-symbols-outlined text-[16px]">delete_sweep</span>
                مسح السجل
              </button>
            )}
            <button 
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-outline/20 flex items-center justify-center hover:bg-black/5 transition-colors"
              aria-label="إغلاق السجل"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        <div className={styles.drawerBody}>
          {!runs.length ? (
            <div className="flex flex-col items-center justify-center h-full py-16 text-muted gap-4">
              <span className="material-symbols-outlined text-[48px] opacity-30">history</span>
              <p className="text-sm">{t('noRecent')}</p>
            </div>
          ) : (
            <div className={styles.drawerList}>
              {runs.map(run => {
                const isPositive = run.delta > 0;
                return (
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
                          <span className="material-symbols-outlined text-[16px]">
                            {run.type === 'image' ? 'image' : run.type === 'video' ? 'videocam' : 'description'}
                          </span>
                        </span>
                        
                        <span className={`${styles.deltaBadge} ${isPositive ? styles.deltaPositive : styles.deltaNeutral}`}>
                          {isPositive ? '+' : ''}{run.delta.toFixed(1)}
                        </span>
                      </div>

                      <strong className={styles.recentCardTitle}>{run.title}</strong>
                      
                      <div className={styles.recentCardScores}>
                        <span>التقييم: {run.verdict}</span>
                      </div>
                    </button>
                    
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(run.id);
                      }}
                      className={styles.recentDeleteBtn}
                      title="حذف هذه العملية"
                      aria-label="حذف هذه العملية"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
