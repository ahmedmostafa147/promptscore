'use client';

import { useState, useEffect } from 'react';
import styles from './ToolSection.module.css';
import { StructuredError } from './error-types';

const ICONS: Record<string, string> = {
  'rate-limit': '⏱',
  timeout: '⌛',
  network: '⚠',
  'api-key': '⛔',
  validation: '✏',
  generic: '⚠',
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

  return (
    <div className={styles.errorPanel} role="alert" aria-live="assertive">
      <div className={styles.errorHeader}>
        <span className={styles.errorIcon}>{ICONS[error.kind]}</span>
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
