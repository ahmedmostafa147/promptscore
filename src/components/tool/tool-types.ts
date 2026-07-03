export type PromptType = 'text' | 'image' | 'video';
export type FocusArea = 'clarity' | 'guardrails' | 'structure' | 'reasoning' | 'creativity' | 'conversion';

export const PROMPT_TYPES = [
  {
    key: 'text' as const,
    label: 'Text',
    fileName: 'system_prompt.txt',
    helper: 'Chatbots, agents, and LLM workflows',
    example:
      'Write a long article about technology and artificial intelligence and how it changes the world.',
    placeholder:
      'Paste your text prompt here...\n\nExample:\nWrite a welcome email for new customers.',
  },
  {
    key: 'image' as const,
    label: 'Image',
    fileName: 'image_prompt.txt',
    helper: 'Midjourney, Flux, and image generation tools',
    example:
      'Draw a beautiful landscape with mountains and a river at sunset.',
    placeholder:
      'Paste your image prompt here...\n\nExample:\nA modern living room with large windows at sunrise.',
  },
  {
    key: 'video' as const,
    label: 'Video',
    fileName: 'video_prompt.txt',
    helper: 'Runway, Veo, and cinematic scene prompts',
    example:
      'Make a video of a sports car driving fast on a mountain highway.',
    placeholder:
      'Paste your video prompt here...\n\nExample:\nWaves crashing on a sandy beach in broad daylight.',
  },
];

export const DIMS = [
  { key: 'clarity', label: 'Clarity' },
  { key: 'specificity', label: 'Specificity' },
  { key: 'constraints', label: 'Constraints' },
  { key: 'context', label: 'Context' },
  { key: 'edge_safety', label: 'Edge safety' },
  { key: 'efficiency', label: 'Token efficiency' },
];

export const USE_CASE_OPTIONS = [
  { value: 'general-assistant', label: 'General assistant' },
  { value: 'customer-support', label: 'Customer support' },
  { value: 'research-analysis', label: 'Research and analysis' },
  { value: 'coding-agent', label: 'Coding agent' },
  { value: 'marketing-copy', label: 'Marketing copy' },
  { value: 'image-generation', label: 'Image generation' },
  { value: 'video-generation', label: 'Video generation' },
] as const;

export interface ScoreData {
  scores: Record<string, number>;
  overall: number;
  issues?: string[];
  strengths?: string[];
}

export interface PromptBlueprintItem {
  section: string;
  purpose: string;
}

export interface PromptTestCase {
  title: string;
  input: string;
  expectedBehavior: string;
}

export interface PromptInsights {
  verdict: string;
  summary: string;
  recommendations: string[];
  usageNotes: string[];
  idealFor: string[];
  watchOutFor: string[];
  promptBlueprint: PromptBlueprintItem[];
  testCases: PromptTestCase[];
}

export interface Result {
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

export interface RecentRun {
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
  result?: Result;
}

export function scoreColor(score: number) {
  if (score < 5) return '#f87171';
  if (score < 7.5) return '#f59e0b';
  return '#4adeaa';
}

export function scoreLabel(score: number) {
  if (score < 5) return 'Poor';
  if (score < 7.5) return 'Fair';
  return 'Good';
}

export function truncate(text: string, maxLength = 72) {
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}...` : text;
}

export function useCaseLabel(value: string) {
  return USE_CASE_OPTIONS.find(o => o.value === value)?.label || value;
}
