'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const FEEDBACK_MS = 1_800;

/**
 * Copies text to the clipboard and reports success for a short window.
 *
 * `navigator.clipboard` rejects on insecure origins and when permission is
 * denied, so the promise is handled rather than assumed to resolve.
 */
export function useCopy(): { copied: boolean; copy: (text: string) => void } {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const copy = useCallback((text: string) => {
    void navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopied(false), FEEDBACK_MS);
      })
      .catch((error: unknown) => {
        console.warn('[clipboard] copy failed', error);
      });
  }, []);

  return { copied, copy };
}
