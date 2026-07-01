'use client';

import { useState, useEffect } from 'react';
import { Clock, Hourglass, AlertTriangle, Key, AlertCircle } from 'lucide-react';
import styles from './ToolSection.module.css';
import { StructuredError } from './error-types';

const ICONS: Record<string, React.ComponentType<{ size?: number | string }>> = {
  'rate-limit': Clock,
  timeout: Hourglass,
  network: AlertTriangle,
  'api-key': Key,
  validation: AlertCircle,
  generic: AlertTriangle,
};

interface ErrorDisplayProps {
  error: StructuredError;
  onRetry?: () => void;
}

export default function ErrorDisplay({ error, onRetry }: ErrorDisplayProps) {
  const [countdown, setCountdown] = useState(
    error.kind === 'rate-limit' && error.retryAfterMs
      ? Math.ceil(error.retryAfterMs / 1000)
      : 0,
  );

  useEffect(() => {
    if (countdown <= 0) return;
    const id = setInterval(() => setCountdown(c => (c <= 1 ? 0 : c - 1)), 1000);
    return () => clearInterval(id);
  }, [countdown]);

  const IconComponent = ICONS[error.kind] || ICONS.generic;

  return (
    <div className={styles.errorPanel} role="alert" aria-live="assertive">
      <div className={styles.errorHeader}>
        <span className={styles.errorIcon}><IconComponent size={20} /></span>
        <span className={styles.errorTitle}>{error.message}</span>
      </div>
      <p className={styles.errorSuggestion}>{error.suggestion}</p>
      {error.retryable && (
        <div className={styles.errorActions}>
          {countdown > 0 ? (
            <span className={styles.errorCountdown}>Retry in {countdown}s</span>
          ) : (
            <button
              type="button"
              className={styles.errorRetryBtn}
              onClick={onRetry}
            >
              Try again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
