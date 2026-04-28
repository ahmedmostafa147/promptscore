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

const PROBLEM_CARDS = [
  {
    title: 'Weak prompts produce expensive output',
    text: 'Teams lose time and tokens when vague prompts create generic, unstable, or unsafe responses.',
  },
  {
    title: 'Prompt quality drifts across the team',
    text: 'Everyone writes prompts differently, so results vary across product, growth, support, and creative work.',
  },
  {
    title: 'Iteration is too manual',
    text: 'Most tools rewrite prompts without first showing what is broken or whether the new version is actually better.',
  },
];

const AUDIENCES = [
  {
    title: 'AI product teams',
    text: 'Ship more reliable assistants, agents, and workflows without reviewing every prompt by hand.',
  },
  {
    title: 'Creative and growth teams',
    text: 'Improve image and video prompting with better structure, style cues, and constraints.',
  },
  {
    title: 'Freelancers and agencies',
    text: 'Move faster from draft prompts to client-ready prompts with clearer before and after proof.',
  },
];

const DIFFERENTIATORS = [
  {
    title: 'Score first, then rewrite',
    text: 'PromptScore shows what is weak before changing anything, then scores the improved version again.',
  },
  {
    title: 'Built for text, image, and video',
    text: 'One workflow handles chat prompts, visual generation prompts, and cinematic video prompting.',
  },
  {
    title: 'Single-screen optimization',
    text: 'Diagnosis, rewrite, issues, strengths, and copy-ready output stay together in one fast workflow.',
  },
];

const STEPS = [
  {
    title: '1. Paste your prompt',
    text: 'Choose the prompt type and drop in the raw prompt you are currently using.',
  },
  {
    title: '2. Get scored and rewritten',
    text: 'PromptScore evaluates six dimensions, rewrites the prompt, and keeps the original goal intact.',
  },
  {
    title: '3. Compare and ship',
    text: 'Review before and after quality, copy the stronger prompt, and push it back into your workflow.',
  },
];

const PRICING = [
  {
    title: 'Free Beta',
    price: '$0',
    note: 'Available now',
    points: [
      'Optimize text, image, and video prompts',
      'Before and after scoring',
      'Copy-ready rewritten prompt',
      'Best for solo testing and early teams',
    ],
    cta: 'Start free',
    href: '#tool',
    featured: true,
  },
  {
    title: 'Pro and Team',
    price: 'Soon',
    note: 'Planned next',
    points: [
      'Shared prompt libraries',
      'Project-specific scoring rules',
      'Team collaboration workflows',
      'Usage controls and analytics',
    ],
    cta: 'Try the beta now',
    href: '#tool',
    featured: false,
  },
] as const;

function scoreColor(score: number) {
  if (score < 5) return '#f87171';
  if (score < 7.5) return '#f59e0b';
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
  const stepLabels = ['Scoring original', 'Rewriting', 'Scoring optimized'];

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

  return (
    <main className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />

      <header className={styles.nav}>
        <a href="#top" className={styles.brand}>
          <span className={styles.logoMark} aria-hidden="true">
            <span className={styles.logoCore} />
            <span className={styles.logoRing} />
          </span>
          <span className={styles.brandText}>
            Prompt<span>Score</span>
          </span>
        </a>

        <nav className={styles.navLinks}>
          <a href="#problem">Problem</a>
          <a href="#audience">Audience</a>
          <a href="#how">How it works</a>
          <a href="#pricing">Pricing</a>
        </nav>

        <a href="#tool" className={styles.navCta}>
          Try it
        </a>
      </header>

      <section id="top" className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>Prompt optimization for teams shipping with AI</span>
          <h1 className={styles.heroTitle}>
            Turn vague prompts into production-ready prompts for text, image, and video.
          </h1>
          <p className={styles.heroText}>
            PromptScore diagnoses weak prompts, rewrites them with stronger structure and constraints,
            then proves the upgrade with before and after scoring.
          </p>

          <div className={styles.heroActions}>
            <a href="#tool" className={styles.btnPrimary}>
              Optimize a prompt
            </a>
            <a href="#pricing" className={styles.btnGhost}>
              View pricing
            </a>
          </div>

          <div className={styles.metricRow}>
            <div className={styles.metricCard}>
              <strong>6</strong>
              <span>quality dimensions scored</span>
            </div>
            <div className={styles.metricCard}>
              <strong>3</strong>
              <span>prompt modes in one flow</span>
            </div>
            <div className={styles.metricCard}>
              <strong>1</strong>
              <span>copy-ready rewritten result</span>
            </div>
          </div>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.planetWrap} aria-hidden="true">
            <div className={styles.planetAura} />
            <div className={styles.planet}>
              <span className={styles.planetRing} />
              <span className={styles.planetShine} />
            </div>
          </div>

          <div className={styles.previewCard}>
            <div className={styles.previewHeader}>
              <span>Prompt health snapshot</span>
              <span className={styles.previewPill}>Live scoring</span>
            </div>
            <div className={styles.previewScore}>
              <div>
                <small>Original</small>
                <strong>4.6</strong>
              </div>
              <div className={styles.previewDelta}>+3.9</div>
              <div>
                <small>Optimized</small>
                <strong>8.5</strong>
              </div>
            </div>
            <div className={styles.previewBars}>
              {DIMS.slice(0, 4).map((dim, index) => (
                <div key={dim.key} className={styles.previewBarRow}>
                  <span>{dim.label}</span>
                  <div className={styles.previewBarTrack}>
                    <div
                      className={styles.previewBarFill}
                      style={{ width: `${58 + index * 9}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="problem" className={styles.section}>
        <div className={styles.sectionIntro}>
          <span className={styles.eyebrow}>The problem</span>
          <h2>Most teams know their prompts are weak, but do not know where to fix them first.</h2>
          <p>
            PromptScore makes prompt quality visible so you can stop guessing and start improving with
            evidence.
          </p>
        </div>
        <div className={styles.cardGrid}>
          {PROBLEM_CARDS.map(card => (
            <article key={card.title} className={styles.infoCard}>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="audience" className={styles.section}>
        <div className={styles.sectionIntro}>
          <span className={styles.eyebrow}>Who it is for</span>
          <h2>Built for the people turning AI prompts into real output every day.</h2>
          <p>
            Whether you are shipping product features or generating creative assets, PromptScore helps
            you tighten prompt quality faster.
          </p>
        </div>
        <div className={styles.cardGrid}>
          {AUDIENCES.map(card => (
            <article key={card.title} className={styles.infoCard}>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionIntro}>
          <span className={styles.eyebrow}>Why it is better</span>
          <h2>Better than simple prompt rewriters because it shows quality, not just output.</h2>
          <p>
            The workflow is designed to help you trust the result, compare progress, and move from draft
            prompt to stronger production prompt in one pass.
          </p>
        </div>
        <div className={styles.cardGrid}>
          {DIFFERENTIATORS.map(card => (
            <article key={card.title} className={styles.infoCard}>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how" className={styles.section}>
        <div className={styles.sectionIntro}>
          <span className={styles.eyebrow}>How it works</span>
          <h2>A simple loop: inspect, improve, compare.</h2>
          <p>
            The product keeps the feedback tight enough for solo use and clear enough for team reviews.
          </p>
        </div>
        <div className={styles.stepsGrid}>
          {STEPS.map(stepItem => (
            <article key={stepItem.title} className={styles.stepCard}>
              <h3>{stepItem.title}</h3>
              <p>{stepItem.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="tool" className={styles.section}>
        <div className={styles.sectionIntro}>
          <span className={styles.eyebrow}>Try it now</span>
          <h2>Paste a prompt and see the upgrade in the same screen.</h2>
          <p>
            Start with your current prompt, or load an example to see how PromptScore works before you
            use your own content.
          </p>
        </div>

        <div className={styles.toolShell}>
          <div className={styles.toolTop}>
            <div>
              <h3 className={styles.toolTitle}>Prompt optimizer</h3>
              <p className={styles.toolSubtitle}>
                Diagnose weak instructions, generate a stronger version, and compare the delta.
              </p>
            </div>
            <span className={styles.toolBadge}>Free beta</span>
          </div>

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
            <button className={styles.btnPrimaryButton} onClick={analyze} disabled={loading}>
              {loading ? 'Analyzing...' : 'Analyze and optimize'}
            </button>
            <button className={styles.btnGhostButton} onClick={() => setPrompt(selectedType.example)}>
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
                  <div className={styles.stepNum}>{step > i + 1 ? 'OK' : i + 1}</div>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          )}

          {result && (
            <div className={styles.results}>
              <div className={styles.subSectionLabel}>Score comparison</div>
              <div className={styles.panels}>
                <div className={styles.panel}>
                  <div className={styles.panelHeader}>
                    <span className={styles.panelTitle}>Original</span>
                    <span className={styles.overallScore} style={{ color: scoreColor(result.original.overall) }}>
                      {result.original.overall.toFixed(1)}
                    </span>
                  </div>
                  <div className={styles.panelBody}>
                    {DIMS.map(dim => {
                      const value = result.original.scores[dim.key] ?? 0;
                      return (
                        <div key={dim.key} className={styles.dim}>
                          <div className={styles.dimHeader}>
                            <span className={styles.dimName}>{dim.label}</span>
                            <span style={{ color: scoreColor(value), fontSize: 12 }}>{value.toFixed(1)}</span>
                          </div>
                          <div className={styles.barTrack}>
                            <div
                              className={styles.barFill}
                              style={{ width: `${(value / 10) * 100}%`, background: scoreColor(value) }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className={`${styles.panel} ${styles.panelAccent}`}>
                  <div className={styles.panelHeader}>
                    <span className={styles.panelTitle}>Optimized</span>
                    <span className={styles.overallScore} style={{ color: scoreColor(result.optimized.overall) }}>
                      {result.optimized.overall.toFixed(1)}
                    </span>
                  </div>
                  <div className={styles.panelBody}>
                    {DIMS.map(dim => {
                      const value = result.optimized.scores[dim.key] ?? 0;
                      return (
                        <div key={dim.key} className={styles.dim}>
                          <div className={styles.dimHeader}>
                            <span className={styles.dimName}>{dim.label}</span>
                            <span style={{ color: scoreColor(value), fontSize: 12 }}>{value.toFixed(1)}</span>
                          </div>
                          <div className={styles.barTrack}>
                            <div
                              className={styles.barFill}
                              style={{ width: `${(value / 10) * 100}%`, background: scoreColor(value) }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className={styles.rewriteWrap}>
                <div className={styles.subSectionLabel}>Optimized prompt</div>
                <div className={styles.improvedPanel}>
                  <div className={styles.improvedHeader}>
                    <span className={styles.improvedTitle}>Rewritten output</span>
                    <button className={styles.copyBtn} onClick={copyPrompt}>
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className={styles.improvedBody}>
                    <pre className={styles.improvedText}>{result.optimized.prompt}</pre>
                  </div>
                </div>
              </div>

              {(result.original.issues?.length || result.original.strengths?.length) && (
                <div className={styles.notesWrap}>
                  {result.original.issues?.length ? (
                    <>
                      <div className={styles.subSectionLabel}>Issues found</div>
                      <div className={styles.tags}>
                        {result.original.issues.map((issue, i) => (
                          <span key={`${issue}-${i}`} className={`${styles.tag} ${styles.tagIssue}`}>
                            Issue: {issue}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : null}
                  {result.original.strengths?.length ? (
                    <>
                      <div className={styles.subSectionLabel}>Strengths kept</div>
                      <div className={styles.tags}>
                        {result.original.strengths.map((strength, i) => (
                          <span key={`${strength}-${i}`} className={`${styles.tag} ${styles.tagOk}`}>
                            Strength: {strength}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section id="pricing" className={styles.section}>
        <div className={styles.sectionIntro}>
          <span className={styles.eyebrow}>Pricing</span>
          <h2>Start free now, with paid team features planned as the product grows.</h2>
          <p>
            The current public release is focused on making the core optimizer useful first, then adding
            team workflows on top.
          </p>
        </div>

        <div className={styles.pricingGrid}>
          {PRICING.map(plan => (
            <article
              key={plan.title}
              className={`${styles.pricingCard} ${plan.featured ? styles.pricingCardFeatured : ''}`}
            >
              <div className={styles.pricingHead}>
                <span className={styles.pricingTier}>{plan.title}</span>
                <strong className={styles.pricingPrice}>{plan.price}</strong>
                <span className={styles.pricingNote}>{plan.note}</span>
              </div>
              <div className={styles.pricingPoints}>
                {plan.points.map(point => (
                  <div key={point} className={styles.pricingPoint}>
                    {point}
                  </div>
                ))}
              </div>
              <a href={plan.href} className={plan.featured ? styles.btnPrimary : styles.btnGhost}>
                {plan.cta}
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.finalCta}>
        <div>
          <span className={styles.eyebrow}>Ready to try it</span>
          <h2>Launch with the current beta, then grow into a stronger prompt workflow.</h2>
          <p>
            Start by optimizing one real prompt from your product, campaign, or creative workflow.
          </p>
        </div>
        <a href="#tool" className={styles.btnPrimary}>
          Open the optimizer
        </a>
      </section>
    </main>
  );
}
