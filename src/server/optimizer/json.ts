/**
 * Extracts a JSON object from raw model output.
 *
 * Models wrap JSON in markdown fences, prepend reasoning blocks, and emit
 * trailing commas. This parser peels those layers off in increasing order of
 * aggressiveness and throws only when nothing salvageable remains.
 */
export function extractJson(text: string): unknown {
  const cleaned = stripWrappers(text);

  const direct = tryParse(cleaned);
  if (direct.ok) return direct.value;

  const braced = sliceFirstObject(cleaned);
  if (!braced) throw new JsonExtractionError('No JSON object found in model output');

  const parsed = tryParse(braced);
  if (parsed.ok) return parsed.value;

  const repaired = tryParse(repair(braced));
  if (repaired.ok) return repaired.value;

  throw new JsonExtractionError('Model returned JSON that could not be repaired');
}

export class JsonExtractionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'JsonExtractionError';
  }
}

/** Removes reasoning blocks and markdown code fences. */
function stripWrappers(text: string): string {
  return text
    .replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '')
    .replace(/```[\w-]*\s*/g, '')
    .trim();
}

function tryParse(text: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false };
  }
}

/**
 * Returns the first balanced `{…}` span, ignoring braces that appear inside
 * string literals so that prose containing `{` cannot unbalance the scan.
 */
function sliceFirstObject(text: string): string | null {
  const start = text.indexOf('{');
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i++) {
    const char = text[i];

    if (escaped) {
      escaped = false;
      continue;
    }
    if (char === '\\') {
      escaped = true;
      continue;
    }
    if (char === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (char === '{') depth++;
    else if (char === '}' && --depth === 0) return text.slice(start, i + 1);
  }

  return null;
}

/**
 * Repairs the two malformations models actually produce: trailing commas and
 * raw control characters inside strings.
 *
 * Note it deliberately does NOT rewrite single quotes to double quotes — that
 * corrupts every apostrophe inside otherwise valid string content.
 */
function repair(text: string): string {
  return escapeControlChars(text.replace(/,\s*([}\]])/g, '$1'));
}

const CONTROL_CHAR_MAX = 0x1f;

const CONTROL_ESCAPES: Record<string, string> = {
  '\n': String.raw`\n`,
  '\r': String.raw`\r`,
  '\t': String.raw`\t`,
};

/**
 * Escapes the whitespace control characters JSON allows in escaped form and
 * drops the rest, which are never meaningful in model output.
 */
function escapeControlChars(text: string): string {
  let result = '';
  for (const char of text) {
    if (char.charCodeAt(0) > CONTROL_CHAR_MAX) {
      result += char;
      continue;
    }
    result += CONTROL_ESCAPES[char] ?? '';
  }
  return result;
}
