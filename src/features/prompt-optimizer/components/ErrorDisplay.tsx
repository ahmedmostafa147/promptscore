'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { AlertCircle, AlertTriangle, Clock, Hourglass, Key } from 'lucide-react';

import type { ClassifiedError, ErrorKind } from '../lib/errors';
import styles from './optimizer.module.css';

const ICONS: Record<ErrorKind, typeof AlertTriangle> = {
  'rate-limit': Clock,
  timeout: Hourglass,
  network: AlertTriangle,
  unavailable: Key,
  validation: AlertCircle,
  generic: AlertTriangle,
};

export default function ErrorDisplay({
  error,
  onRetry,
}: {
  error: ClassifiedError;
  onRetry: () => void;
}) {
  const t = useTranslations('Tool.errors');

  // The deadline is stamped when the error is classified, so this component
  // only has to tick a clock — no impure call during render.
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!error.retryAt) return;
    const id = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(id);
  }, [error.retryAt]);

  const countdown = error.retryAt ? Math.max(0, Math.ceil((error.retryAt - now) / 1000)) : 0;

  const Icon = ICONS[error.kind];

  return (
    <div className={styles.errorPanel} role="alert">
      <div className={styles.errorHeader}>
        <span className={styles.errorIcon}>
          <Icon size={20} aria-hidden />
        </span>
        <span className={styles.errorTitle}>{t(`${error.kind}.title`)}</span>
      </div>

      <p className={styles.errorSuggestion} dir="auto">
        {error.kind === 'validation' && error.detail
          ? error.detail
          : t(`${error.kind}.suggestion`)}
      </p>

      {error.retryable && (
        <div className={styles.errorActions}>
          {countdown > 0 ? (
            <span className={styles.errorCountdown}>{t('retryIn', { seconds: countdown })}</span>
          ) : (
            <button type="button" className={styles.errorRetryBtn} onClick={onRetry}>
              {t('retry')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
