'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import styles from './TrustSection.module.css';

const DIMENSIONS = [
  { icon: '◎', title: 'Clarity', desc: 'Is the instruction unambiguous? Can the model parse the intent without guessing?' },
  { icon: '⊕', title: 'Specificity', desc: 'Does the prompt define scope, constraints, and expected output format?' },
  { icon: '⛊', title: 'Constraints', desc: 'Are guardrails, boundaries, and safety rules explicitly stated?' },
  { icon: '◈', title: 'Context', desc: 'Does the prompt provide enough background for the model to reason correctly?' },
  { icon: '⚑', title: 'Edge safety', desc: 'Does the prompt handle edge cases, ambiguity, and adversarial inputs?' },
  { icon: '⚡', title: 'Token efficiency', desc: 'Is the prompt concise without sacrificing instruction quality?' },
];

const BEFORE_BARS = [
  { key: 'dim1Title', pct: 28 },
  { key: 'dim2Title', pct: 18 },
  { key: 'dim3Title', pct: 10 },
  { key: 'dim4Title', pct: 22 },
];

const AFTER_BARS = [
  { key: 'dim1Title', pct: 88 },
  { key: 'dim2Title', pct: 82 },
  { key: 'dim4Title', pct: 90 },
];

export default function TrustSection() {
  const t = useTranslations('Trust');

  const DIMENSIONS = [
    { icon: '◎', title: t('dim1Title'), desc: t('dim1Desc') },
    { icon: '⊕', title: t('dim2Title'), desc: t('dim2Desc') },
    { icon: '⛊', title: t('dim3Title'), desc: t('dim3Desc') },
    { icon: '◈', title: t('dim4Title'), desc: t('dim4Desc') },
    { icon: '⚑', title: t('dim5Title'), desc: t('dim5Desc') },
    { icon: '⚡', title: t('dim6Title'), desc: t('dim6Desc') },
  ];

  return (
    <section id="methodology" className={styles.section}>
      <span className={styles.eyebrow}>{t('eyebrow')}</span>
      <h2 className={styles.heading}>{t('heading')}</h2>
      <p className={styles.subtitle}>
        {t('subtitle')}
      </p>

      <div className={styles.dimGrid}>
        {DIMENSIONS.map(dim => (
          <article key={dim.title} className={styles.dimCard}>
            <div className={styles.dimIcon}>{dim.icon}</div>
            <h3 className={styles.dimTitle}>{dim.title}</h3>
            <p className={styles.dimDesc}>{dim.desc}</p>
          </article>
        ))}
      </div>

      <div className={styles.demoWrap}>
        <div className={styles.demoHeader}>
          <span className={styles.demoLabel}>{t('demoLabel')}</span>
          <span className={styles.demoDelta}>{t('demoDelta')}</span>
        </div>
        <div className={styles.demoGrid}>
          <div className={styles.demoPanel}>
            <div className={styles.demoPanelLabel}>{t('demoBefore')}</div>
            <div className={styles.demoScore} style={{ color: '#f87171' }}>3.2</div>
            <p className={styles.demoPrompt}>{t('demoBeforePrompt')}</p>
            <div className={styles.barRow}>
              {BEFORE_BARS.map(b => (
                <div key={b.key} className={styles.barItem}>
                  <span className={styles.barName}>{t(b.key)}</span>
                  <div className={styles.barTrack}>
                    <div className={`${styles.barFill} ${styles.barFillWeak}`} style={{ width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`${styles.demoPanel} ${styles.demoPanelAccent}`}>
            <div className={styles.demoPanelLabel}>{t('demoAfter')}</div>
            <div className={styles.demoScore} style={{ color: '#4adeaa' }}>8.7</div>
            <p className={styles.demoPrompt}>
              {t('demoAfterPrompt')}
            </p>
            <div className={styles.barRow}>
              {AFTER_BARS.map(b => (
                <div key={b.key} className={styles.barItem}>
                  <span className={styles.barName}>{t(b.key)}</span>
                  <div className={styles.barTrack}>
                    <div className={styles.barFill} style={{ width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
