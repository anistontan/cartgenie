import { describe, it, expect } from 'vitest';

function sumCents(values: number[]): number {
  return values.reduce((s, v) => s + v, 0);
}

describe('price math', () => {
  it('sums cent values correctly', () => {
    expect(sumCents([1999, 250])).toBe(2249);
  });
});

