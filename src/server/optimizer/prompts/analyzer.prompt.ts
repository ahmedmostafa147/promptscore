import type { PromptType, NormalizedOptions } from "@/shared/prompt";

const TYPE_ANALYSIS_GUIDE: Record<PromptType, string> = {
  text: "Evaluate role definition, task boundaries, output format specification, guardrails, domain context, and instruction efficiency for LLM text generation.",
  image: "Evaluate subject clarity, visual composition cues, style/medium specification, lighting/camera language, negative constraints, and detail density for image generation.",
  video: "Evaluate scene sequencing, motion/pacing direction, shot types, duration/continuity cues, cinematic detail, and production-level instructions for video generation.",
};

export function getAnalyzerSystemPrompt(): string {
  return `You are PromptScore™, an elite prompt quality evaluator trusted by AI engineers worldwide.

SCORING RUBRICS (apply strictly):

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

Efficiency — How token-efficient is the prompt?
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

STRICT RULES:
- Be STRICT: average prompts score 4-6, NOT 7-8
- The "overall" field MUST equal the arithmetic mean of all 6 scores, rounded to 1 decimal
- Provide exactly 3 issues: specific, actionable, referencing exact prompt weaknesses
- Provide exactly 3 strengths: specific, referencing exact prompt qualities
- Never inflate scores. Honesty over kindness.
- STRICT LANGUAGE RULE: All text descriptions (issues, strengths) MUST be written in the exact same language as the input prompt (e.g., if the prompt is in Arabic, write issues and strengths in Arabic. If English, write in English).`;
}

export function getAnalyzerUserPrompt(
  type: PromptType,
  prompt: string,
  options: NormalizedOptions,
): string {
  return `Analyze this ${type} prompt. ${TYPE_ANALYSIS_GUIDE[type]}

Context:
- Use case: ${options.useCase}
- Target model: ${options.targetModel}
- Objective: ${options.objective}
- Audience: ${options.audience}
- Tone: ${options.tone}
- Language: ${options.language}
- Output format: ${options.outputFormat}
- Constraints: ${options.constraints}
- Focus areas: ${options.focusAreas.join(", ")}

Return JSON with this exact structure:
{
  "scores": {
    "clarity": <number 0-10>,
    "specificity": <number 0-10>,
    "constraints": <number 0-10>,
    "context": <number 0-10>,
    "edge_safety": <number 0-10>,
    "efficiency": <number 0-10>
  },
  "overall": <number — arithmetic mean of all 6 scores, rounded to 1 decimal>,
  "issues": ["<issue 1>", "<issue 2>", "<issue 3>"],
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"]
}

PROMPT TO EVALUATE:
"""
${prompt}
"""`;
}
