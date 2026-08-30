import { beforeEach, describe, expect, it } from 'vitest';

import { LlmClient, type LlmProvider, type LlmRequest } from '@/server/llm';
import { resetCache } from '@/server/optimizer/cache';
import { OptimizerService } from '@/server/optimizer/optimizer.service';

const PROMPT = 'Write a welcome email for new customers of a SaaS product.';
const REWRITE = 'Role:\nYou are a SaaS copywriter.\n\nTask:\nWrite a welcome email.';

/** A judgement where the rewrite regressed on efficiency, as the rubric allows. */
const JUDGEMENT = JSON.stringify({
  original: {
    scores: { clarity: 6, specificity: 3, constraints: 2, context: 4, edge_safety: 3, efficiency: 7 },
    overall: 4.2,
    issues: ['no length given', 'no audience', 'no constraints'],
    strengths: ['clear goal', 'short', 'easy to edit'],
  },
  rewrite: {
    scores: { clarity: 9, specificity: 8, constraints: 9, context: 7, edge_safety: 7, efficiency: 5 },
    overall: 7.5,
  },
  verdict: 'Strong draft',
  summary: 'Structure improved; efficiency regressed.',
  recommendations: ['name the product'],
  usageNotes: ['use for the first onboarding email'],
  idealFor: ['activation campaigns'],
  watchOutFor: ['no real product data'],
  promptBlueprint: [{ section: 'Role', purpose: 'bounds the model' }],
  testCases: [{ title: 'typical', input: 'a new signup', expectedBehavior: 'follows the format' }],
});

/** Records every request and answers by mode, so call order is observable. */
function stubProvider() {
  const requests: LlmRequest[] = [];
  const provider: LlmProvider = {
    name: 'stub',
    isConfigured: true,
    complete: (request) => {
      requests.push(request);
      return Promise.resolve(request.json ? JUDGEMENT : REWRITE);
    },
  };
  return { provider, requests };
}

function buildService() {
  const { provider, requests } = stubProvider();
  return { service: new OptimizerService(new LlmClient([provider])), requests };
}

describe('OptimizerService', () => {
  beforeEach(resetCache);

  it('completes a run in exactly two LLM calls', async () => {
    const { service, requests } = buildService();

    await service.optimize(PROMPT, 'text');

    expect(requests).toHaveLength(2);
  });

  it('rewrites first, then judges', async () => {
    const { service, requests } = buildService();

    await service.optimize(PROMPT, 'text');

    expect(requests[0]?.json).toBe(false);
    expect(requests[1]?.json).toBe(true);
    // The judge must see both prompts to score them against a shared reference.
    expect(requests[1]?.user).toContain(PROMPT);
    expect(requests[1]?.user).toContain(REWRITE);
  });

  it('assembles both analyses, the rewrite, and a signed delta', async () => {
    const { service } = buildService();

    const result = await service.optimize(PROMPT, 'text');

    expect(result.original.prompt).toBe(PROMPT);
    expect(result.optimized.prompt).toBe(REWRITE);
    expect(result.original.overall).toBe(4.2);
    expect(result.optimized.overall).toBe(7.5);
    expect(result.delta).toBe(3.3);
  });

  it('carries a regressed dimension through instead of flattening it', async () => {
    const { service } = buildService();

    const result = await service.optimize(PROMPT, 'text');

    expect(result.optimized.scores.efficiency).toBeLessThan(result.original.scores.efficiency);
  });

  it('serves a repeat request from cache without calling the model', async () => {
    const { service, requests } = buildService();

    await service.optimize(PROMPT, 'text');
    await service.optimize(PROMPT, 'text');

    expect(requests).toHaveLength(2);
  });

  it('treats a changed option as a different request', async () => {
    const { service, requests } = buildService();

    await service.optimize(PROMPT, 'text');
    await service.optimize(PROMPT, 'text', { tone: 'Technical' });

    expect(requests).toHaveLength(4);
  });

  it('rejects a prompt below the minimum length before calling the model', async () => {
    const { service, requests } = buildService();

    await expect(service.optimize('hi', 'text')).rejects.toThrow('Prompt too short');
    expect(requests).toHaveLength(0);
  });

  it('falls back to deterministic insights when the judge returns a sparse payload', async () => {
    const sparse: LlmProvider = {
      name: 'sparse',
      isConfigured: true,
      complete: (request) => Promise.resolve(request.json ? '{"verdict":"ok"}' : REWRITE),
    };
    const service = new OptimizerService(new LlmClient([sparse]));

    const result = await service.optimize(PROMPT, 'text');

    expect(result.insights.testCases.length).toBeGreaterThan(0);
    expect(result.insights.promptBlueprint.length).toBeGreaterThan(0);
  });
});
