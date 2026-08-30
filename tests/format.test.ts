import { describe, expect, it } from 'vitest';
import { formatDelta, scoreBand, scoreColor, truncate } from '@/features/prompt-optimizer/lib/format';

describe('scoreBand', () => {
  it.each([
    [0, 'poor'],
    [4.9, 'poor'],
    [5, 'fair'],
    [7.4, 'fair'],
    [7.5, 'good'],
    [10, 'good'],
  ] as const)('maps %s to %s', (score, band) => {
    expect(scoreBand(score)).toBe(band);
  });

  it('gives every band a distinct colour', () => {
    expect(new Set([scoreColor(1), scoreColor(6), scoreColor(9)]).size).toBe(3);
  });
});

describe('formatDelta', () => {
  it.each([
    [1.25, '+1.3'],
    [0, '0.0'],
    [-0.6, '-0.6'],
  ])('renders %s as %s', (delta, expected) => {
    expect(formatDelta(delta)).toBe(expected);
  });
});

describe('truncate', () => {
  it('leaves short text untouched', () => {
    expect(truncate('short', 10)).toBe('short');
  });

  it('caps long text at the requested length', () => {
    expect(truncate('abcdefghij', 5)).toBe('abcd…');
  });
});
