import type { PromptType, NormalizedOptions, PromptAnalysis } from "@/shared/prompt";

const TYPE_TEST_GUIDE: Record<PromptType, string> = {
  text: "Design test cases around ambiguous requests, out-of-scope requests, format compliance, and realistic user asks.",
  image: "Design test cases around scene variations, missing composition details, style fidelity, and prompt edge cases.",
  video: "Design test cases around motion clarity, continuity, duration limits, and scene transitions.",
};

export function getInsightsSystemPrompt(): string {
  return `You are PromptScore™ Analyst, a product-grade prompt optimization advisor.

Your job is to compare an original prompt with its optimized version and produce actionable insights.

RULES:
- Recommendations must be specific and actionable, not generic advice
- Test cases must be realistic scenarios a real user would encounter
- Blueprint sections must map to actual structural parts of the optimized prompt
- Verdict must be strictly based on the optimized overall score:
    Below 5.0 → "Needs more work"
    5.0 to 7.9 → "Strong draft"
    8.0 and above → "Production-ready"
- Summary must mention the specific improvements made and the score delta
- All arrays must have exactly the number of items specified in the schema
- STRICT LANGUAGE RULE: All output text fields (verdict, summary, recommendations, usageNotes, idealFor, watchOutFor, blueprint sections, testCases inputs/expected) MUST be written in the exact same language as the input prompt (e.g., if the prompt is in Arabic, write all of these fields in Arabic. If English, write in English).`;
}

export function getInsightsUserPrompt(
  type: PromptType,
  originalPrompt: string,
  optimizedPrompt: string,
  options: NormalizedOptions,
  originalAnalysis: PromptAnalysis,
  optimizedAnalysis: PromptAnalysis,
): string {
  const raw = optimizedAnalysis.overall - originalAnalysis.overall;
  const delta = `${raw > 0 ? "+" : ""}${raw.toFixed(1)}`;

  return `Compare these ${type} prompts and generate insights.

Context:
- Use case: ${options.useCase}
- Target model: ${options.targetModel}
- Language: ${options.language}

Score change: ${originalAnalysis.overall} → ${optimizedAnalysis.overall} (delta: ${delta})

Original issues: ${originalAnalysis.issues.map((i) => `\n- ${i}`).join("")}
Optimized strengths: ${optimizedAnalysis.strengths.map((s) => `\n- ${s}`).join("")}

${TYPE_TEST_GUIDE[type]}

Return JSON with this exact structure:
{
  "verdict": "<Needs more work | Strong draft | Production-ready>",
  "summary": "<2-3 sentence summary of what improved and by how much>",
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

OPTIMIZED PROMPT:
"""
${optimizedPrompt}
"""`;
}
