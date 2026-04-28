'use client';

import { useState } from 'react';
import styles from './page.module.css';

const PROMPT_TYPES = [
  {
    key: 'text',
    label: 'Text',
    fileName: 'system_prompt.txt',
    helper: 'Chatbots, agents, and LLM workflows',
    example:
      "You are a customer support agent. Help users with their questions. Be nice and professional. Don't answer questions that are not related to our product. Our product is a project management tool.",
    placeholder:
      'Paste your text prompt here...\n\nExample:\nYou are a helpful assistant. Answer questions accurately and ask clarifying questions when the request is ambiguous.',
  },
  {
    key: 'image',
    label: 'Image',
    fileName: 'image_prompt.txt',
    helper: 'Midjourney, Flux, and image generation tools',
    example:
      'Create a cinematic product shot of a matte black smartwatch on a reflective stone surface at sunrise, with warm rim lighting, soft fog, shallow depth of field, ultra-detailed textures, and premium editorial style.',
    placeholder:
      'Paste your image prompt here...\n\nExample:\nA cinematic portrait of a founder in a modern workspace, dramatic side lighting, 85mm lens, shallow depth of field, realistic skin texture, muted earth-tone palette.',
  },
  {
    key: 'video',
    label: 'Video',
    fileName: 'video_prompt.txt',
    helper: 'Runway, Veo, and cinematic scene prompts',
    example:
      'Generate a 12-second tracking shot of a futuristic train entering a neon-lit desert station at night, with drifting dust, dynamic reflections, realistic motion blur, and a slow dramatic camera push.',
    placeholder:
      'Paste your video prompt here...\n\nExample:\nAn 8-second cinematic drone shot that rises above ocean cliffs at golden hour, revealing a glass house, smooth camera motion, realistic waves, and natural film color grading.',
  },
] as const;

const DIMS = [
  { key: 'clarity', label: 'Clarity' },
  { key: 'specificity', label: 'Specificity' },
  { key: 'constraints', label: 'Constraints' },
  { key: 'context', label: 'Context' },
  { key: 'edge_safety', label: 'Edge safety' },
  { key: 'efficiency', label: 'Token efficiency' },
];

function scoreColor(s: number) {
  if (s < 5) return '#f87171';
  if (s < 7.5) return '#f59e0b';
  return '#4adeaa';
}

interface ScoreData {
  scores: Record<string, number>;
  overall: number;
  issues?: string[];
  strengths?: string[];
}

interface Result {
  original: ScoreData & { prompt: string };
  optimized: ScoreData & { prompt: string };
}

type PromptType = (typeof PROMPT_TYPES)[number]['key'];

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [type, setType] = useState<PromptType>('text');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const selectedType = PROMPT_TYPES.find(item => item.key === type) ?? PROMPT_TYPES[0];

  async function analyze() {
    if (!prompt.trim() || prompt.trim().length < 10) {
      setError('Please enter a prompt first.');
      return;
    }

    setError('');
    setLoading(true);
    setResult(null);
    setStep(1);

    try {
      const stepTimer = setTimeout(() => setStep(2), 2000);
      const stepTimer2 = setTimeout(() => setStep(3), 4000);

      const res = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, type }),
      });

      clearTimeout(stepTimer);
      clearTimeout(stepTimer2);

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setStep(4);
      setResult(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  function copyPrompt() {
    if (!result) {
      return;
    }

    navigator.clipboard.writeText(result.optimized.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const stepLabels = ['Scoring original', 'Rewriting', 'Scoring optimized'];

  return (
    <main className={styles.wrap}>
      <div className={styles.header}>
        <h1 className={styles.logo}>
          Prompt<span>Score</span>
        </h1>
        <span className={styles.badge}>MVP</span>
      </div>

      <div className={styles.sectionLabel}>Your prompt</div>
      <div className={styles.promptBox}>
        <div className={styles.promptBoxHeader}>
          <div className={styles.promptFile}>
            <span className={`${styles.dot} ${styles.r}`}/>
            <span className={`${styles.dot} ${styles.y}`}/>
            <span className={`${styles.dot} ${styles.g}`}/>
            <span className={styles.fileName}>{selectedType.fileName}</span>
          </div>
          <div className={styles.typeTabs} role="tablist" aria-label="Prompt type">
            {PROMPT_TYPES.map(option => (
              <button
                key={option.key}
                type="button"
                role="tab"
                aria-selected={type === option.key}
                className={`${styles.typeTab} ${type === option.key ? styles.typeTabActive : ''}`}
                onClick={() => setType(option.key)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.promptMeta}>
          <span className={styles.typePill}>{selectedType.label} prompt</span>
          <span className={styles.typeHelper}>{selectedType.helper}</span>
        </div>

        <textarea
          className={styles.textarea}
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          placeholder={selectedType.placeholder}
        />
      </div>

      <div className={styles.actions}>
        <button className={styles.btnPrimary} onClick={analyze} disabled={loading}>
          {loading ? '⏳ Analyzing...' : '▶ Analyze & Optimize'}
        </button>
        <button className={styles.btnGhost} onClick={() => setPrompt(selectedType.example)}>
          Load {selectedType.label.toLowerCase()} example
        </button>
        <span className={styles.charCount}>{prompt.length} chars</span>
      </div>

      {error && <div className={styles.errorMsg}>{error}</div>}

      {loading && (
        <div className={styles.stepsWrap}>
          {stepLabels.map((label, i) => (
            <div
              key={label}
              className={`${styles.stepItem} ${step === i + 1 ? styles.stepActive : step > i + 1 ? styles.stepDone : ''}`}
            >
              <div className={styles.stepNum}>{step > i + 1 ? '✓' : i + 1}</div>
              <span>{label}</span>
            </div>
          ))}
        </div>
      )}

      {result && (
        <div className={styles.results}>
          <div className={styles.sectionLabel}>Score comparison</div>
          <div className={styles.panels}>
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>Original</span>
                <span className={styles.overallScore} style={{ color: scoreColor(result.original.overall) }}>
                  {result.original.overall.toFixed(1)}
                </span>
              </div>
              <div className={styles.panelBody}>
                {DIMS.map(d => {
                  const val = result.original.scores[d.key] ?? 0;
                  return (
                    <div key={d.key} className={styles.dim}>
                      <div className={styles.dimHeader}>
                        <span className={styles.dimName}>{d.label}</span>
                        <span style={{ color: scoreColor(val), fontSize: 12 }}>{val.toFixed(1)}</span>
                      </div>
                      <div className={styles.barTrack}>
                        <div
                          className={styles.barFill}
                          style={{ width: `${(val / 10) * 100}%`, background: scoreColor(val) }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className={`${styles.panel} ${styles.panelAccent}`}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle} style={{ color: 'var(--accent)' }}>
                  Optimized
                </span>
                <span className={styles.overallScore} style={{ color: scoreColor(result.optimized.overall) }}>
                  {result.optimized.overall.toFixed(1)}
                </span>
              </div>
              <div className={styles.panelBody}>
                {DIMS.map(d => {
                  const val = result.optimized.scores[d.key] ?? 0;
                  return (
                    <div key={d.key} className={styles.dim}>
                      <div className={styles.dimHeader}>
                        <span className={styles.dimName}>{d.label}</span>
                        <span style={{ color: scoreColor(val), fontSize: 12 }}>{val.toFixed(1)}</span>
                      </div>
                      <div className={styles.barTrack}>
                        <div
                          className={styles.barFill}
                          style={{ width: `${(val / 10) * 100}%`, background: scoreColor(val) }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 24 }}>
            <div className={styles.sectionLabel}>Optimized prompt</div>
            <div className={styles.improvedPanel}>
              <div className={styles.improvedHeader}>
                <span className={styles.improvedTitle}>✦ AI-rewritten</span>
                <button className={styles.copyBtn} onClick={copyPrompt}>
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <div className={styles.improvedBody}>
                <pre className={styles.improvedText}>{result.optimized.prompt}</pre>
              </div>
            </div>
          </div>

          {(result.original.issues?.length || result.original.strengths?.length) && (
            <div style={{ marginTop: 24 }}>
              {result.original.issues?.length ? (
                <>
                  <div className={styles.sectionLabel}>Issues found</div>
                  <div className={styles.tags}>
                    {result.original.issues.map((issue, i) => (
                      <span key={`${issue}-${i}`} className={`${styles.tag} ${styles.tagIssue}`}>
                        ⚠ {issue}
                      </span>
                    ))}
                  </div>
                </>
              ) : null}
              {result.original.strengths?.length ? (
                <>
                  <div className={styles.sectionLabel} style={{ marginTop: 16 }}>
                    Strengths kept
                  </div>
                  <div className={styles.tags}>
                    {result.original.strengths.map((strength, i) => (
                      <span key={`${strength}-${i}`} className={`${styles.tag} ${styles.tagOk}`}>
                        ✓ {strength}
                      </span>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
