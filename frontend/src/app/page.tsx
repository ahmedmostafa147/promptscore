'use client';

import { useEffect, useState } from 'react';
import styles from './page.module.css';

const RECENT_RUNS_KEY = 'promptscore-recent-runs';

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

const USE_CASE_OPTIONS = [
  { value: 'general-assistant', label: 'General assistant' },
  { value: 'customer-support', label: 'Customer support' },
  { value: 'research-analysis', label: 'Research and analysis' },
  { value: 'coding-agent', label: 'Coding agent' },
  { value: 'marketing-copy', label: 'Marketing copy' },
  { value: 'image-generation', label: 'Image generation' },
  { value: 'video-generation', label: 'Video generation' },
] as const;

const MODEL_OPTIONS = ['ChatGPT / GPT-5', 'Claude', 'Gemini', 'Midjourney', 'Flux', 'Runway / Veo'] as const;
const TONE_OPTIONS = ['Professional', 'Analytical', 'Concise', 'Persuasive', 'Creative'] as const;
const LANGUAGE_OPTIONS = ['English', 'Arabic', 'Bilingual'] as const;
const FOCUS_AREAS = [
  { key: 'clarity', label: 'Clarity' },
  { key: 'guardrails', label: 'Guardrails' },
  { key: 'structure', label: 'Structure' },
  { key: 'reasoning', label: 'Reasoning' },
  { key: 'creativity', label: 'Creativity' },
  { key: 'conversion', label: 'Conversion' },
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
] as const;

const DIFFERENTIATORS = [
  {
    title: 'Optimization strategy controls',
    text: 'Guide the optimization by use case, target model, tone, language, objective, and must-have constraints.',
  },
  {
    title: 'Actionable prompt intelligence',
    text: 'Get recommendations, prompt blueprint sections, test cases, and not just a rewritten prompt.',
  },
  {
    title: 'Reusable workflow',
    text: 'Save recent runs locally and export a report for review, QA, or team handoff.',
  },
] as const;

const STEPS = [
  { title: '1. Define the prompt strategy', text: 'Pick the use case, target model, and the outcome the prompt should drive.' },
  { title: '2. Generate a stronger prompt pack', text: 'PromptScore scores, rewrites, and builds a richer prompt package around it.' },
  { title: '3. Validate before shipping', text: 'Use the score delta, blueprint, and test cases to pressure-test the result.' },
] as const;

type PromptType = (typeof PROMPT_TYPES)[number]['key'];
type FocusArea = (typeof FOCUS_AREAS)[number]['key'];

interface ScoreData {
  scores: Record<string, number>;
  overall: number;
  issues?: string[];
  strengths?: string[];
}

interface PromptBlueprintItem {
  section: string;
  purpose: string;
}

interface PromptTestCase {
  title: string;
  input: string;
  expectedBehavior: string;
}

interface PromptInsights {
  verdict: string;
  summary: string;
  recommendations: string[];
  usageNotes: string[];
  idealFor: string[];
  watchOutFor: string[];
  promptBlueprint: PromptBlueprintItem[];
  testCases: PromptTestCase[];
}

interface Result {
  original: ScoreData & { prompt: string };
  optimized: ScoreData & { prompt: string };
  insights: PromptInsights;
  context: {
    type: PromptType;
    useCase: string;
    targetModel: string;
    tone: string;
    language: string;
    focusAreas: string[];
  };
  delta: number;
}

interface RecentRun {
  id: string;
  title: string;
  prompt: string;
  type: PromptType;
  useCase: string;
  targetModel: string;
  objective: string;
  audience: string;
  constraints: string;
  outputFormat: string;
  tone: string;
  language: string;
  focusAreas: string[];
  verdict: string;
  delta: number;
}

function scoreColor(score: number) {
  if (score < 5) return '#f87171';
  if (score < 7.5) return '#f59e0b';
  return '#4adeaa';
}

function truncate(text: string, maxLength = 72) {
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}...` : text;
}

function useCaseLabel(value: string) {
  return USE_CASE_OPTIONS.find(option => option.value === value)?.label || value;
}

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [type, setType] = useState<PromptType>('text');
  const [useCase, setUseCase] = useState('general-assistant');
  const [targetModel, setTargetModel] = useState('ChatGPT / GPT-5');
  const [objective, setObjective] = useState('');
  const [audience, setAudience] = useState('');
  const [constraints, setConstraints] = useState('');
  const [outputFormat, setOutputFormat] = useState('Short answer with bullets');
  const [tone, setTone] = useState('Professional');
  const [language, setLanguage] = useState('English');
  const [focusAreas, setFocusAreas] = useState<FocusArea[]>(['clarity', 'guardrails', 'structure']);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [reportCopied, setReportCopied] = useState(false);
  const [recentRuns, setRecentRuns] = useState<RecentRun[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(true);

  const selectedType = PROMPT_TYPES.find(item => item.key === type) ?? PROMPT_TYPES[0];
  const stepLabels = ['Scoring original', 'Rewriting', 'Scoring optimized'];

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const raw = window.localStorage.getItem(RECENT_RUNS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) setRecentRuns(parsed.slice(0, 6));
    } catch {
      setRecentRuns([]);
    }
  }, []);

  function persistRecentRuns(runs: RecentRun[]) {
    setRecentRuns(runs);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(RECENT_RUNS_KEY, JSON.stringify(runs));
    }
  }

  function toggleFocusArea(area: FocusArea) {
    setFocusAreas(current => {
      if (current.includes(area)) {
        return current.length === 1 ? current : current.filter(item => item !== area);
      }

      if (current.length >= 4) {
        return [...current.slice(1), area];
      }

      return [...current, area];
    });
  }

  function saveRecentRun(nextResult: Result) {
    const nextRun: RecentRun = {
      id: `${Date.now()}`,
      title: truncate(objective.trim() || prompt.trim() || useCaseLabel(useCase)),
      prompt,
      type,
      useCase,
      targetModel,
      objective,
      audience,
      constraints,
      outputFormat,
      tone,
      language,
      focusAreas,
      verdict: nextResult.insights.verdict,
      delta: nextResult.delta,
    };

    const merged = [nextRun, ...recentRuns.filter(run => run.prompt !== nextRun.prompt)].slice(0, 6);
    persistRecentRuns(merged);
  }

  function loadRecentRun(run: RecentRun) {
    setPrompt(run.prompt);
    setType(run.type);
    setUseCase(run.useCase);
    setTargetModel(run.targetModel);
    setObjective(run.objective);
    setAudience(run.audience);
    setConstraints(run.constraints);
    setOutputFormat(run.outputFormat);
    setTone(run.tone);
    setLanguage(run.language);
    setFocusAreas(run.focusAreas as FocusArea[]);
    setResult(null);
    setError('');
    setShowAdvanced(true);
  }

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
      const stepTimer = setTimeout(() => setStep(2), 1500);
      const stepTimer2 = setTimeout(() => setStep(3), 3200);

      const res = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          type,
          useCase,
          targetModel,
          objective,
          audience,
          constraints,
          outputFormat,
          tone,
          language,
          focusAreas,
        }),
      });

      clearTimeout(stepTimer);
      clearTimeout(stepTimer2);

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');

      setStep(4);
      setResult(data);
      saveRecentRun(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  function copyPrompt() {
    if (!result) return;
    navigator.clipboard.writeText(result.optimized.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function copyReport() {
    if (!result) return;

    const report = [
      '# PromptScore Report',
      '',
      `- Prompt type: ${result.context.type}`,
      `- Use case: ${useCaseLabel(useCase)}`,
      `- Target model: ${targetModel}`,
      `- Tone: ${tone}`,
      `- Language: ${language}`,
      `- Verdict: ${result.insights.verdict}`,
      `- Score delta: ${result.delta > 0 ? '+' : ''}${result.delta.toFixed(1)}`,
      '',
      '## Summary',
      result.insights.summary,
      '',
      '## Optimized Prompt',
      result.optimized.prompt,
      '',
      '## Recommendations',
      ...result.insights.recommendations.map(item => `- ${item}`),
      '',
      '## Prompt Blueprint',
      ...result.insights.promptBlueprint.map(item => `- ${item.section}: ${item.purpose}`),
      '',
      '## Test Cases',
      ...result.insights.testCases.map(item => `- ${item.title}: ${item.input} | Expected: ${item.expectedBehavior}`),
    ].join('\n');

    navigator.clipboard.writeText(report);
    setReportCopied(true);
    setTimeout(() => setReportCopied(false), 1800);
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
          <a href="#how">How it works</a>
          <a href="#tool">Tool</a>
          <a href="#pricing">Pricing</a>
        </nav>

        <a href="#tool" className={styles.navCta}>
          Try it
        </a>
      </header>

      <section id="top" className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>Prompt optimization for teams shipping with AI</span>
          <h1 className={styles.heroTitle}>Turn vague prompts into production-ready prompt systems.</h1>
          <p className={styles.heroText}>
            PromptScore now combines scoring, rewriting, strategy controls, recommendations, prompt
            blueprint, and validation test cases in one workflow.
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
              <strong>8</strong>
              <span>strategy inputs that steer optimization</span>
            </div>
            <div className={styles.metricCard}>
              <strong>3</strong>
              <span>validation test cases generated per run</span>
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
              <span>Prompt systems snapshot</span>
              <span className={styles.previewPill}>Strategy mode</span>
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
                    <div className={styles.previewBarFill} style={{ width: `${58 + index * 9}%` }} />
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
          <h2>Teams know their prompts are weak, but usually cannot fix them systematically.</h2>
          <p>PromptScore makes prompt quality visible so you can improve with evidence instead of guessing.</p>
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

      <section className={styles.section}>
        <div className={styles.sectionIntro}>
          <span className={styles.eyebrow}>Why it is better</span>
          <h2>More than a prompt rewriter. It is becoming a prompt operating system.</h2>
          <p>The workflow is designed to help you trust the result, compare progress, and ship stronger prompts.</p>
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
          <h2>A stronger loop: define, optimize, validate.</h2>
          <p>The product now helps you control the optimization strategy, not just view a rewritten prompt.</p>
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
          <h2>Build stronger prompts with strategy controls and richer output.</h2>
          <p>Feed PromptScore the raw prompt, the target model, the business objective, and the structure you want.</p>
        </div>

        <div className={styles.toolShell}>
          <div className={styles.toolTop}>
            <div>
              <h3 className={styles.toolTitle}>Prompt optimizer</h3>
              <p className={styles.toolSubtitle}>
                Diagnose weak instructions, generate a stronger version, and compare the delta with a reusable report.
              </p>
            </div>
            <span className={styles.toolBadge}>Free beta</span>
          </div>

          <div className={styles.toolToolbar}>
            <button type="button" className={styles.inlineToggle} onClick={() => setShowAdvanced(current => !current)}>
              {showAdvanced ? 'Hide strategy controls' : 'Show strategy controls'}
            </button>
            <span className={styles.inlineHint}>Add intent, audience, constraints, and focus areas before optimizing.</span>
          </div>

          {showAdvanced ? (
            <div className={styles.controlGrid}>
              <div className={styles.controlCard}>
                <label className={styles.fieldLabel}>Use case</label>
                <select className={styles.fieldSelect} value={useCase} onChange={e => setUseCase(e.target.value)}>
                  {USE_CASE_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.controlCard}>
                <label className={styles.fieldLabel}>Target model</label>
                <select className={styles.fieldSelect} value={targetModel} onChange={e => setTargetModel(e.target.value)}>
                  {MODEL_OPTIONS.map(option => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.controlCard}>
                <label className={styles.fieldLabel}>Tone</label>
                <select className={styles.fieldSelect} value={tone} onChange={e => setTone(e.target.value)}>
                  {TONE_OPTIONS.map(option => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.controlCard}>
                <label className={styles.fieldLabel}>Language</label>
                <select className={styles.fieldSelect} value={language} onChange={e => setLanguage(e.target.value)}>
                  {LANGUAGE_OPTIONS.map(option => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className={`${styles.controlCard} ${styles.controlCardWide}`}>
                <label className={styles.fieldLabel}>Primary objective</label>
                <textarea
                  className={styles.fieldTextarea}
                  value={objective}
                  onChange={e => setObjective(e.target.value)}
                  placeholder="What outcome should the prompt drive?"
                />
              </div>

              <div className={styles.controlCard}>
                <label className={styles.fieldLabel}>Audience</label>
                <input
                  className={styles.fieldInput}
                  value={audience}
                  onChange={e => setAudience(e.target.value)}
                  placeholder="Who receives the output?"
                />
              </div>

              <div className={styles.controlCard}>
                <label className={styles.fieldLabel}>Output format</label>
                <input
                  className={styles.fieldInput}
                  value={outputFormat}
                  onChange={e => setOutputFormat(e.target.value)}
                  placeholder="JSON, bullets, table..."
                />
              </div>

              <div className={`${styles.controlCard} ${styles.controlCardWide}`}>
                <label className={styles.fieldLabel}>Must-have constraints</label>
                <textarea
                  className={styles.fieldTextarea}
                  value={constraints}
                  onChange={e => setConstraints(e.target.value)}
                  placeholder="What must the model avoid, include, or respect?"
                />
              </div>

              <div className={`${styles.controlCard} ${styles.controlCardFull}`}>
                <label className={styles.fieldLabel}>Optimization focus</label>
                <div className={styles.focusWrap}>
                  {FOCUS_AREAS.map(area => (
                    <button
                      key={area.key}
                      type="button"
                      className={`${styles.focusChip} ${focusAreas.includes(area.key) ? styles.focusChipActive : ''}`}
                      onClick={() => toggleFocusArea(area.key)}
                    >
                      {area.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {recentRuns.length ? (
            <div className={styles.recentPanel}>
              <div className={styles.recentHeader}>
                <span className={styles.subSectionLabel}>Recent analyses</span>
                <span className={styles.recentHint}>Saved in this browser</span>
              </div>
              <div className={styles.recentList}>
                {recentRuns.map(run => (
                  <button key={run.id} type="button" className={styles.recentItem} onClick={() => loadRecentRun(run)}>
                    <strong>{run.title}</strong>
                    <span>{useCaseLabel(run.useCase)} · {run.targetModel}</span>
                    <span>{run.verdict} · {run.delta > 0 ? '+' : ''}{run.delta.toFixed(1)}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className={styles.promptBox}>
            <div className={styles.promptBoxHeader}>
              <div className={styles.promptFile}>
                <span className={`${styles.dot} ${styles.r}`} />
                <span className={`${styles.dot} ${styles.y}`} />
                <span className={`${styles.dot} ${styles.g}`} />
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

          {error ? <div className={styles.errorMsg}>{error}</div> : null}

          {loading ? (
            <div className={styles.stepsWrap}>
              {stepLabels.map((label, i) => (
                <div key={label} className={`${styles.stepItem} ${step === i + 1 ? styles.stepActive : step > i + 1 ? styles.stepDone : ''}`}>
                  <div className={styles.stepNum}>{step > i + 1 ? 'OK' : i + 1}</div>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          ) : null}

          {result ? (
            <div className={styles.results}>
              <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                  <span className={styles.summaryLabel}>Verdict</span>
                  <strong className={styles.summaryValue}>{result.insights.verdict}</strong>
                  <p>{result.insights.summary}</p>
                </div>
                <div className={styles.summaryCard}>
                  <span className={styles.summaryLabel}>Score delta</span>
                  <strong className={styles.summaryValue}>{result.delta > 0 ? '+' : ''}{result.delta.toFixed(1)}</strong>
                  <p>Original {result.original.overall.toFixed(1)} {'->'} Optimized {result.optimized.overall.toFixed(1)}</p>
                </div>
                <div className={styles.summaryCard}>
                  <span className={styles.summaryLabel}>Strategy fit</span>
                  <strong className={styles.summaryValue}>{useCaseLabel(useCase)}</strong>
                  <p>{targetModel} · {tone} · {language}</p>
                </div>
              </div>

              <div className={styles.contextTags}>
                {result.context.focusAreas.map(area => (
                  <span key={area} className={styles.contextTag}>{area}</span>
                ))}
              </div>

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
                            <div className={styles.barFill} style={{ width: `${(value / 10) * 100}%`, background: scoreColor(value) }} />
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
                            <div className={styles.barFill} style={{ width: `${(value / 10) * 100}%`, background: scoreColor(value) }} />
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
                    <div className={styles.copyActions}>
                      <button className={styles.copyBtn} onClick={copyPrompt}>{copied ? 'Copied prompt' : 'Copy prompt'}</button>
                      <button className={styles.copyBtn} onClick={copyReport}>{reportCopied ? 'Copied report' : 'Copy report'}</button>
                    </div>
                  </div>
                  <div className={styles.improvedBody}>
                    <pre className={styles.improvedText}>{result.optimized.prompt}</pre>
                  </div>
                </div>
              </div>

              <div className={styles.insightGrid}>
                <div className={styles.insightCard}>
                  <div className={styles.subSectionLabel}>Recommendations</div>
                  <ul className={styles.insightList}>
                    {result.insights.recommendations.map(item => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className={styles.insightCard}>
                  <div className={styles.subSectionLabel}>Usage notes</div>
                  <ul className={styles.insightList}>
                    {result.insights.usageNotes.map(item => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className={styles.insightCard}>
                  <div className={styles.subSectionLabel}>Best fit</div>
                  <div className={styles.dualList}>
                    <div>
                      <span className={styles.dualListLabel}>Ideal for</span>
                      <ul className={styles.insightList}>
                        {result.insights.idealFor.map(item => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <span className={styles.dualListLabel}>Watch out for</span>
                      <ul className={styles.insightList}>
                        {result.insights.watchOutFor.map(item => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.notesWrap}>
                <div className={styles.subSectionLabel}>Prompt blueprint</div>
                <div className={styles.blueprintGrid}>
                  {result.insights.promptBlueprint.map(item => (
                    <article key={item.section} className={styles.blueprintCard}>
                      <h4>{item.section}</h4>
                      <p>{item.purpose}</p>
                    </article>
                  ))}
                </div>
              </div>

              <div className={styles.notesWrap}>
                <div className={styles.subSectionLabel}>Validation test cases</div>
                <div className={styles.testGrid}>
                  {result.insights.testCases.map(item => (
                    <article key={item.title} className={styles.testCard}>
                      <h4>{item.title}</h4>
                      <p><strong>Input:</strong> {item.input}</p>
                      <p><strong>Expected:</strong> {item.expectedBehavior}</p>
                    </article>
                  ))}
                </div>
              </div>

              {(result.original.issues?.length || result.original.strengths?.length) ? (
                <div className={styles.notesWrap}>
                  {result.original.issues?.length ? (
                    <>
                      <div className={styles.subSectionLabel}>Issues found</div>
                      <div className={styles.tags}>
                        {result.original.issues.map((issue, i) => (
                          <span key={`${issue}-${i}`} className={`${styles.tag} ${styles.tagIssue}`}>Issue: {issue}</span>
                        ))}
                      </div>
                    </>
                  ) : null}
                  {result.original.strengths?.length ? (
                    <>
                      <div className={styles.subSectionLabel}>Strengths kept</div>
                      <div className={styles.tags}>
                        {result.original.strengths.map((strength, i) => (
                          <span key={`${strength}-${i}`} className={`${styles.tag} ${styles.tagOk}`}>Strength: {strength}</span>
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      <section id="pricing" className={styles.section}>
        <div className={styles.sectionIntro}>
          <span className={styles.eyebrow}>Pricing</span>
          <h2>Start free now, with paid team features planned next.</h2>
          <p>The current beta focuses on making the optimizer strong before adding persistent collaboration and analytics.</p>
        </div>

        <div className={styles.pricingGrid}>
          <article className={`${styles.pricingCard} ${styles.pricingCardFeatured}`}>
            <div className={styles.pricingHead}>
              <span className={styles.pricingTier}>Free Beta</span>
              <strong className={styles.pricingPrice}>$0</strong>
              <span className={styles.pricingNote}>Available now</span>
            </div>
            <div className={styles.pricingPoints}>
              <div className={styles.pricingPoint}>Prompt optimizer for text, image, and video</div>
              <div className={styles.pricingPoint}>Advanced strategy controls</div>
              <div className={styles.pricingPoint}>Blueprint, recommendations, and test cases</div>
              <div className={styles.pricingPoint}>Local recent-run history and report export</div>
            </div>
            <a href="#tool" className={styles.btnPrimary}>Start free</a>
          </article>

          <article className={styles.pricingCard}>
            <div className={styles.pricingHead}>
              <span className={styles.pricingTier}>Pro and Team</span>
              <strong className={styles.pricingPrice}>Soon</strong>
              <span className={styles.pricingNote}>Planned next</span>
            </div>
            <div className={styles.pricingPoints}>
              <div className={styles.pricingPoint}>Saved prompt libraries across devices</div>
              <div className={styles.pricingPoint}>Project-level scoring rubrics</div>
              <div className={styles.pricingPoint}>Review flows, versioning, and collaboration</div>
              <div className={styles.pricingPoint}>Analytics, governance, and shared reports</div>
            </div>
            <a href="#tool" className={styles.btnGhost}>Explore the beta</a>
          </article>
        </div>
      </section>

      <section className={styles.finalCta}>
        <div>
          <span className={styles.eyebrow}>Ready to level it up</span>
          <h2>Use the beta as your first prompt operating layer, then expand into team workflows.</h2>
          <p>Start with one real prompt from your product, campaign, support queue, or research workflow.</p>
        </div>
        <a href="#tool" className={styles.btnPrimary}>Open the optimizer</a>
      </section>
    </main>
  );
}
