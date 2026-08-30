import type { OptimizationResult } from '@/shared/prompt';
import { formatDelta } from './format';

/** Labels supplied by the caller so this module stays free of UI copy. */
export interface ReportLabels {
  title: string;
  promptType: string;
  useCase: string;
  tone: string;
  language: string;
  verdict: string;
  scoreDelta: string;
  summary: string;
  optimizedTitle: string;
  recommendations: string;
  promptBlueprint: string;
  testCases: string;
  expected: string;
  /** Translated prompt-type name, e.g. "نص". */
  promptTypeValue: string;
  /** Translated use-case name. */
  useCaseValue: string;
}

/** Renders a shareable Markdown report of one optimization run. */
export function buildReport(result: OptimizationResult, labels: ReportLabels): string {
  const { context, insights, optimized, delta } = result;

  return [
    `# ${labels.title}`,
    '',
    `- ${labels.promptType}: ${labels.promptTypeValue}`,
    `- ${labels.useCase}: ${labels.useCaseValue}`,
    `- ${labels.tone}: ${context.tone}`,
    `- ${labels.language}: ${context.language}`,
    `- ${labels.verdict}: ${insights.verdict}`,
    `- ${labels.scoreDelta}: ${formatDelta(delta)}`,
    '',
    `## ${labels.summary}`,
    insights.summary,
    '',
    `## ${labels.optimizedTitle}`,
    optimized.prompt,
    '',
    `## ${labels.recommendations}`,
    ...insights.recommendations.map((item) => `- ${item}`),
    '',
    `## ${labels.promptBlueprint}`,
    ...insights.promptBlueprint.map((item) => `- ${item.section}: ${item.purpose}`),
    '',
    `## ${labels.testCases}`,
    ...insights.testCases.map(
      (item) => `- ${item.title}: ${item.input} | ${labels.expected}: ${item.expectedBehavior}`,
    ),
  ].join('\n');
}
