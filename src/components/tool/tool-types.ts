export type PromptType = 'text' | 'image' | 'video';
export type FocusArea = 'clarity' | 'guardrails' | 'structure' | 'reasoning' | 'creativity' | 'conversion';

export const PROMPT_TYPES = [
  {
    key: 'text' as const,
    label: 'Text',
    fileName: 'system_prompt.txt',
    helper: 'Chatbots, agents, and LLM workflows',
    example:
      "You are a customer support agent. Help users with their questions. Be nice and professional. Don't answer questions that are not related to our product. Our product is a project management tool.",
    placeholder:
      'Paste your text prompt here...\n\nExample:\nYou are a helpful assistant. Answer questions accurately and ask clarifying questions when the request is ambiguous.',
  },
  {
    key: 'image' as const,
    label: 'Image',
    fileName: 'image_prompt.txt',
    helper: 'Midjourney, Flux, and image generation tools',
    example:
      'Create a cinematic product shot of a matte black smartwatch on a reflective stone surface at sunrise, with warm rim lighting, soft fog, shallow depth of field, ultra-detailed textures, and premium editorial style.',
    placeholder:
      'Paste your image prompt here...\n\nExample:\nA cinematic portrait of a founder in a modern workspace, dramatic side lighting, 85mm lens, shallow depth of field, realistic skin texture, muted earth-tone palette.',
  },
  {
    key: 'video' as const,
    label: 'Video',
    fileName: 'video_prompt.txt',
    helper: 'Runway, Veo, and cinematic scene prompts',
    example:
      'Generate a 12-second tracking shot of a futuristic train entering a neon-lit desert station at night, with drifting dust, dynamic reflections, realistic motion blur, and a slow dramatic camera push.',
    placeholder:
      'Paste your video prompt here...\n\nExample:\nAn 8-second cinematic drone shot that rises above ocean cliffs at golden hour, revealing a glass house, smooth camera motion, realistic waves, and natural film color grading.',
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
