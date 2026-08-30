import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cacheKey, cacheSize, resetCache, withCache } from '@/server/optimizer/cache';
import { normalizeOptions } from '@/server/optimizer/normalizers';

const options = normalizeOptions({});

describe('cacheKey', () => {
  it('is stable for identical input', () => {
    expect(cacheKey('write a welcome email', 'text', options)).toBe(
      cacheKey('write a welcome email', 'text', options),
    );
  });

  it('ignores surrounding whitespace', () => {
    expect(cacheKey('  a prompt  ', 'text', options)).toBe(cacheKey('a prompt', 'text', options));
  });

  it('ignores focus-area ordering, which does not change the result', () => {
    const a = normalizeOptions({ focusAreas: ['clarity', 'structure'] });
    const b = normalizeOptions({ focusAreas: ['structure', 'clarity'] });
    expect(cacheKey('a prompt', 'text', a)).toBe(cacheKey('a prompt', 'text', b));
  });

  it('separates different prompts', () => {
    expect(cacheKey('prompt one', 'text', options)).not.toBe(
      cacheKey('prompt two', 'text', options),
    );
  });

  it('separates different prompt types', () => {
    expect(cacheKey('a prompt', 'text', options)).not.toBe(cacheKey('a prompt', 'image', options));
  });

  it('separates different options', () => {
    const other = normalizeOptions({ tone: 'Technical' });
    expect(cacheKey('a prompt', 'text', options)).not.toBe(cacheKey('a prompt', 'text', other));
  });
});

describe('withCache', () => {
  beforeEach(resetCache);

  it('computes once and serves the stored value afterwards', async () => {
    const compute = vi.fn().mockResolvedValue({ delta: 3.9 });

    const first = await withCache('k', compute);
    const second = await withCache('k', compute);

    expect(compute).toHaveBeenCalledTimes(1);
    expect(second).toBe(first);
  });

  it('keeps separate keys independent', async () => {
    const compute = vi.fn().mockResolvedValue('value');

    await withCache('a', compute);
    await withCache('b', compute);

    expect(compute).toHaveBeenCalledTimes(2);
  });

  it('shares one run between concurrent identical requests', async () => {
    let release: (value: string) => void = () => {};
    const compute = vi.fn(() => new Promise<string>((resolve) => (release = resolve)));

    const both = Promise.all([withCache('k', compute), withCache('k', compute)]);
    release('done');

    expect(await both).toEqual(['done', 'done']);
    expect(compute).toHaveBeenCalledTimes(1);
  });

  it('does not cache a failure', async () => {
    const compute = vi
      .fn()
      .mockRejectedValueOnce(new Error('upstream down'))
      .mockResolvedValueOnce('recovered');

    await expect(withCache('k', compute)).rejects.toThrow('upstream down');
    await expect(withCache('k', compute)).resolves.toBe('recovered');
    expect(compute).toHaveBeenCalledTimes(2);
  });

  it('evicts oldest entries past the size cap', async () => {
    for (let i = 0; i < 250; i++) {
      await withCache(`key-${i}`, () => Promise.resolve(i));
    }
    expect(cacheSize()).toBeLessThanOrEqual(200);
  });
});
