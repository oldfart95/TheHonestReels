import { describe, expect, it } from 'vitest';
import { machineConfig } from './config';
import { createSeededRng } from './rng';
import { createEmptySessionStats, spinOnce, updateSessionStats } from './simulator';
import type { MachineConfig } from './types';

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

  it('pays an all-wild line instead of treating it as no base symbol', () => {
    const start = createEmptySessionStats();
    const config: MachineConfig = {
      ...machineConfig,
      reels: Array.from({ length: 5 }, () => ['wild', 'wild', 'wild']),
      paylines: [{ id: 1, name: 'Center', rows: [1, 1, 1, 1, 1] }],
    };
    const result = spinOnce(303, 1, 1, config, start);
    expect(result.lineWins[0]).toMatchObject({
      symbolId: 'wild',
      count: 5,
      payout: machineConfig.symbols.wild.payoutMultiplier[5],
    });
  });
});
