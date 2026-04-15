import { describe, expect, it } from 'vitest';
import { createSeededRng } from './rng';
import { createEmptySessionStats, spinOnce, updateSessionStats } from './simulator';

describe('seeded rng', () => {
  it('is deterministic for the same seed', () => {
    const a = createSeededRng(12345);
    const b = createSeededRng(12345);
    expect([a.next(), a.next(), a.next()]).toEqual([b.next(), b.next(), b.next()]);
  });
});

describe('simulator', () => {
  it('reproduces the same visible grid for the same seed', () => {
    const emptyStats = createEmptySessionStats();
    const a = spinOnce(101, 1, 5, undefined, emptyStats);
    const b = spinOnce(101, 1, 5, undefined, emptyStats);
    expect(a.visibleGrid).toEqual(b.visibleGrid);
    expect(a.totalWin).toEqual(b.totalWin);
  });

  it('updates session stats after a spin', () => {
    const start = createEmptySessionStats();
    const result = spinOnce(202, 1, 2, undefined, start);
    const next = updateSessionStats(start, result);
    expect(next.totalSpins).toBe(1);
    expect(next.totalWagered).toBe(2);
    expect(next.totalReturned).toBe(result.totalWin);
  });
});
