import type {
  FocusArea,
  OptimizationResult,
  PromptType,
  UseCase,
} from '@/shared/prompt';

/** Everything the analyse form holds. One object so it round-trips to history. */
export interface OptimizerForm {
  prompt: string;
  type: PromptType;
  useCase: UseCase;
  targetModel: string;
  objective: string;
  audience: string;
  constraints: string;
  outputFormat: string;
  tone: string;
  language: string;
  focusAreas: FocusArea[];
}

/** A stored run: the exact form that produced it, plus its result. */
export interface RecentRun {
  id: string;
  title: string;
  createdAt: number;
  form: OptimizerForm;
  result: OptimizationResult;
}
