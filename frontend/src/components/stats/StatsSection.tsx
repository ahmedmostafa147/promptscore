'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import styles from './StatsSection.module.css';

function AnimatedNumber({ value, prefix = '', suffix = '', duration = 2000 }: { value: number; prefix?: string; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const nodeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!nodeRef.current || hasAnimated) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setHasAnimated(true);
          const startTime = performance.now();
          const animate = (time: number) => {
            const elapsed = time - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = progress * (2 - progress);
            setCount(Math.floor(easeProgress * value));
            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              setCount(value);
            }
          };
          requestAnimationFrame(animate);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(nodeRef.current);
    return () => observer.disconnect();
  }, [value, duration, hasAnimated]);

  return <span ref={nodeRef}>{prefix}{count.toLocaleString()}{suffix}</span>;
}

export default function StatsSection() {
  const t = useTranslations('Stats');
  const [stats, setStats] = useState({ users: 0, prompts: 0, averageImprovement: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        if (data && typeof data.users === 'number') {
          setStats(data);
        }
      })
      .catch(err => console.error('Failed to load stats', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className={styles.section}>
      <div className={styles.statsBar}>
        <div className={styles.statItem}>
          <div className={styles.statValue}>
            <AnimatedNumber value={stats.users} prefix="+" />
          </div>
          <div className={styles.statLabel}>{t('users')}</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statValue}>
            <AnimatedNumber value={stats.prompts} prefix="+" />
          </div>
          <div className={styles.statLabel}>{t('prompts')}</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statValue}>
            <AnimatedNumber value={stats.averageImprovement} prefix="+" suffix="%" />
          </div>
          <div className={styles.statLabel}>{t('improvement')}</div>
        </div>
      </div>
    </section>
  );
}
