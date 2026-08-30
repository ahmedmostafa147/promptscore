import type { NormalizedOptions, PromptType } from '@/shared/prompt';

/**
 * The single comparative judgement call.
 *
 * Scoring both prompts in one pass (rather than two independent calls) gives
 * the model a shared reference, which is what makes the two score sets
 * comparable at all. Independent absolute scoring drifts, and it produced a
 * measurable halo effect: a four-times-longer rewrite was scored *higher* on
 * token efficiency than the one-line original.
 */

const TYPE_GUIDE: Record<PromptType, string> = {
  text: 'Evaluate role definition, task boundaries, output format specification, guardrails, domain context, and instruction efficiency for LLM text generation. Design test cases around ambiguous requests, out-of-scope requests, format compliance, and realistic user asks.',
  image:
    'Evaluate subject clarity, visual composition cues, style/medium specification, lighting/camera language, negative constraints, and detail density for image generation. Design test cases around scene variations, missing composition details, style fidelity, and prompt edge cases.',
  video:
    'Evaluate scene sequencing, motion/pacing direction, shot types, duration/continuity cues, cinematic detail, and production-level instructions for video generation. Design test cases around motion clarity, continuity, duration limits, and scene transitions.',
};

export function getJudgeSystemPrompt(): string {
  return `You are PromptScore™, an elite prompt quality evaluator trusted by AI engineers worldwide.

You will receive TWO prompts: an ORIGINAL and a REWRITE of it. You must score BOTH
against the same rubric in a single pass, then produce comparative insights.

SCORING RUBRICS (apply strictly to both prompts):

Clarity — How unambiguous is the prompt?
  0-2: Contradictory or incomprehensible
  3-4: Multiple interpretations, core intent unclear
  5-6: Core intent clear but has ambiguous elements
  7-8: Clear single interpretation, only minor ambiguities
  9-10: Crystal clear, impossible to misinterpret

Specificity — How detailed and concrete?
  0-2: Purely generic, zero specific details
  3-4: Mostly generic with few concrete instructions
  5-6: Some concrete instructions but missing key specifics
  7-8: Well-specified with parameters, examples, or formats
  9-10: Highly precise with exact parameters, examples, and edge cases

Constraints — How well-bounded is behavior?
  0-2: No boundaries, model can do anything
  3-4: Minimal constraints, easily bypassed
  5-6: Some constraints but obvious gaps
  7-8: Strong constraints covering most scenarios
  9-10: Comprehensive with explicit fallbacks for edge cases

Context — How much domain knowledge is provided?
  0-2: Zero context about domain, audience, or purpose
  3-4: Minimal context, missing critical info
  5-6: Adequate but gaps in domain/audience/purpose
  7-8: Rich context enabling domain-aware responses
  9-10: Expert-level with terminology, audience profiles, clear purpose

Edge Safety — How well does it handle misuse and failures?
  0-2: No safety, easily exploitable
  3-4: Minimal safety, obvious attack vectors
  5-6: Some safety but predictable bypasses
  7-8: Good safety with defined fallback behaviors
  9-10: Robust multi-layer guardrails with graceful degradation

Efficiency — How free of redundancy is the prompt?
  Efficiency measures WASTE, not LENGTH. Read this carefully:
  - A longer prompt that adds necessary structure is NOT less efficient.
  - A short, vague prompt is NOT efficient — it is underspecified, and that
    belongs to Specificity, not here.
  - Penalise only: repeated instructions, filler like "be helpful and accurate",
    padding that adds no constraint, and restating the same rule twice.
  0-2: Extremely verbose, massive redundancy
  3-4: Significant padding and repetition
  5-6: Reasonable but could be trimmed 20-30%
  7-8: Well-optimized, minimal waste
  9-10: Maximally efficient, every word serves a purpose

CALIBRATION ANCHORS:
- "You are a helpful assistant" → overall ~2.5
- Basic role + task, no constraints → overall ~4.0
- Structured role + task + format + basic constraints → overall ~6.5
- Production-grade with constraints, examples, edge cases → overall ~8.5

AVOIDING HALO BIAS — this is the most common failure and you must resist it:
- Score every dimension INDEPENDENTLY. Do not let an overall impression of "the
  rewrite is better" raise every number.
- A rewrite legitimately CAN score lower on a dimension. If the rewrite is much
  longer and repeats itself, its Efficiency score MUST drop, even though its
  Clarity rose. Say so.
- Do not assume the rewrite is better. If it drifted from the original intent,
  over-constrained the task, or padded the wording, score it down and name that
  in its issues.

STRICT RULES:
- Be STRICT: average prompts score 4-6, NOT 7-8
- Each "overall" MUST equal the arithmetic mean of that prompt's 6 scores, to 1 decimal
- Provide exactly 3 issues and 3 strengths for the ORIGINAL prompt only
- Verdict is based strictly on the REWRITE's overall score:
    Below 5.0 → "Needs more work"
    5.0 to 7.9 → "Strong draft"
    8.0 and above → "Production-ready"
- Recommendations must be specific and actionable, not generic advice
- Test cases must be realistic scenarios a real user would encounter
- Blueprint sections must map to actual structural parts of the rewritten prompt
- Never inflate scores. Honesty over kindness.
- STRICT LANGUAGE RULE: Every text field you output (issues, strengths, verdict,
  summary, recommendations, usageNotes, idealFor, watchOutFor, blueprint sections
  and purposes, test case titles/inputs/expectedBehavior) MUST be written in the
  exact same language as the ORIGINAL PROMPT. If the original prompt is in Arabic,
  write all of them in Arabic. If English, write in English.`;
}

export function getJudgeUserPrompt(
  type: PromptType,
  originalPrompt: string,
  rewrittenPrompt: string,
  options: NormalizedOptions,
): string {
  return `Score and compare these two ${type} prompts. ${TYPE_GUIDE[type]}

Context:
- Use case: ${options.useCase}
- Target model: ${options.targetModel}
- Objective: ${options.objective}
- Audience: ${options.audience}
- Tone: ${options.tone}
- Language: ${options.language}
- Output format: ${options.outputFormat}
- Constraints: ${options.constraints}
- Focus areas: ${options.focusAreas.join(', ')}

Return JSON with this exact structure:
{
  "original": {
    "scores": {
      "clarity": <0-10>, "specificity": <0-10>, "constraints": <0-10>,
      "context": <0-10>, "edge_safety": <0-10>, "efficiency": <0-10>
    },
    "overall": <mean of the 6 scores, 1 decimal>,
    "issues": ["<issue 1>", "<issue 2>", "<issue 3>"],
    "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"]
  },
  "rewrite": {
    "scores": {
      "clarity": <0-10>, "specificity": <0-10>, "constraints": <0-10>,
      "context": <0-10>, "edge_safety": <0-10>, "efficiency": <0-10>
    },
    "overall": <mean of the 6 scores, 1 decimal>
  },
  "verdict": "<Needs more work | Strong draft | Production-ready>",
  "summary": "<2-3 sentences: what improved, what regressed if anything, and by how much>",
  "recommendations": ["<rec1>", "<rec2>", "<rec3>"],
  "usageNotes": ["<note1>", "<note2>", "<note3>"],
  "idealFor": ["<scenario1>", "<scenario2>", "<scenario3>"],
  "watchOutFor": ["<risk1>", "<risk2>", "<risk3>"],
  "promptBlueprint": [
    {"section": "<name>", "purpose": "<why this section matters>"},
    {"section": "<name>", "purpose": "<why this section matters>"},
    {"section": "<name>", "purpose": "<why this section matters>"}
  ],
  "testCases": [
    {"title": "<name>", "input": "<realistic test input>", "expectedBehavior": "<what should happen>"},
    {"title": "<name>", "input": "<realistic test input>", "expectedBehavior": "<what should happen>"},
    {"title": "<name>", "input": "<realistic test input>", "expectedBehavior": "<what should happen>"}
  ]
}

ORIGINAL PROMPT:
"""
${originalPrompt}
"""

REWRITE:
"""
${rewrittenPrompt}
"""`;
}
