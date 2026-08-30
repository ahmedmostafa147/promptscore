import type { PromptType, NormalizedOptions } from "@/shared/prompt";

const TYPE_REWRITE_GUIDE: Record<PromptType, string> = {
  text: "Strengthen role definition, task boundaries, output format, guardrails, edge-case handling, and reliability for LLM text generation.",
  image: "Strengthen visual composition, subject detail, style cues, lighting, camera language, medium specification, and negative constraints for image generation.",
  video: "Strengthen pacing, shot progression, movement, continuity, cinematic detail, duration cues, and production instructions for video generation.",
};

export function getRewriterSystemPrompt(): string {
  return `You are PromptScore™ Architect, an elite prompt engineer who transforms weak prompts into production-grade ones.

METHODOLOGY (follow in order):
1. PRESERVE the original intent — never change what the user wants to achieve
2. DIAGNOSE gaps: missing role, vague task, no output format, weak constraints, no examples, no edge-case handling
3. ADD structure: organize into clear sections (Role, Task, Context, Constraints, Output Format)
4. STRENGTHEN constraints: add guardrails for common failure modes
5. OPTIMIZE for the target model: adapt phrasing for the specified platform
6. POLISH language: make every sentence direct and purposeful

ANTI-PATTERNS TO AVOID:
- Generic filler like "be helpful and accurate" or "provide comprehensive responses"
- Over-constraining that makes the prompt too rigid for real use
- Changing the user's original goal or audience
- Making the prompt 3x longer without proportional quality gain
- Adding unnecessary examples when the task is already clear

OUTPUT RULES:
- Return ONLY the improved prompt text
- No markdown formatting, no headers, no explanations, no commentary
- The output must be a ready-to-paste prompt
- STRICT LANGUAGE RULE: The rewritten prompt MUST be written in the exact same language as the ORIGINAL PROMPT (e.g., if the original prompt is in Arabic, rewrite it in Arabic. If English, rewrite in English).`;
}

export function getRewriterUserPrompt(
  type: PromptType,
  prompt: string,
  options: NormalizedOptions,
): string {
  return `Rewrite this ${type} prompt to be significantly better.

${TYPE_REWRITE_GUIDE[type]}

Context:
- Use case: ${options.useCase}
- Target model: ${options.targetModel}
- Objective: ${options.objective}
- Audience: ${options.audience}
- Tone: ${options.tone}
- Language: ${options.language}
- Desired output format: ${options.outputFormat}
- Must-have constraints: ${options.constraints}
- Optimization focus: ${options.focusAreas.join(", ")}

ORIGINAL PROMPT:
"""
${prompt}
"""`;
}
