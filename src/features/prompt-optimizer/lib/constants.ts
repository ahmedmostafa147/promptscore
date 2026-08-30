import { FOCUS_AREAS, PROMPT_TYPES, SCORE_KEYS, USE_CASES } from '@/shared/prompt';

/**
 * UI option lists.
 *
 * `value` is what travels to the API and into the prompt templates, so it stays
 * in English. The visible label always comes from the message catalogue.
 */

/** Message-catalogue keys, re-exported so components iterate one canonical list. */
export const SCORE_DIMENSIONS = SCORE_KEYS;
export const FOCUS_AREA_OPTIONS = FOCUS_AREAS;
export const USE_CASE_OPTIONS = USE_CASES;
export const PROMPT_TYPE_OPTIONS = PROMPT_TYPES;

export const TARGET_MODEL_OPTIONS = [
  'ChatGPT / GPT-5',
  'Claude',
  'Gemini',
  'Llama',
  'Midjourney',
  'Runway / Veo',
] as const;

export const TONE_OPTIONS = ['Professional', 'Friendly', 'Technical', 'Persuasive', 'Neutral'] as const;

export const LANGUAGE_OPTIONS = ['Arabic', 'English'] as const;

export const OUTPUT_FORMAT_OPTIONS = [
  'Short answer with bullets',
  'Structured sections',
  'JSON',
  'Markdown table',
  'Step-by-step guide',
] as const;

/** Icon name per prompt type, used by the Material Symbols font. */
export const PROMPT_TYPE_ICONS = {
  text: 'description',
  image: 'image',
  video: 'videocam',
} as const;

/** Most recent runs kept in `localStorage`. */
export const MAX_RECENT_RUNS = 6;

/** Score thresholds shared by the colour and label helpers. */
export const SCORE_THRESHOLDS = { poor: 5, fair: 7.5 } as const;
