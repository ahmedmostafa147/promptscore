import { InternalServerErrorException } from "@nestjs/common";

/**
 * Robust JSON extraction — handles markdown fences, thinking blocks,
 * trailing commas, and other common LLM output quirks.
 */
export function extractJson(text: string): unknown {
  // Step 1: Strip thinking/reasoning blocks
  let clean = text
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, "")
    .trim();

  // Step 2: Strip markdown fences
  clean = clean.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

  // Step 3: Try direct parse first
  try {
    return JSON.parse(clean);
  } catch {
    // continue to fallback strategies
  }

  // Step 4: Extract first JSON object via brace matching
  const jsonStr = extractBracedJson(clean);
  if (jsonStr) {
    try {
      return JSON.parse(jsonStr);
    } catch {
      // Step 5: Try repairing common issues
      const repaired = repairJson(jsonStr);
      try {
        return JSON.parse(repaired);
      } catch {
        // fall through
      }
    }
  }

  throw new InternalServerErrorException(
    "Model returned invalid JSON that could not be repaired",
  );
}

function extractBracedJson(text: string): string | null {
  const start = text.indexOf("{");
  if (start === -1) return null;

  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") depth--;
    if (depth === 0) return text.slice(start, i + 1);
  }

  return null;
}

function repairJson(text: string): string {
  return text
    // Remove trailing commas before } or ]
    .replace(/,\s*([}\]])/g, "$1")
    // Fix single quotes to double quotes (simple cases)
    .replace(/'/g, '"')
    // Remove control characters
    .replace(/[\x00-\x1F\x7F]/g, (ch) => (ch === "\n" || ch === "\t" ? ch : ""));
}
