import { createSeededRng } from './rng';
import { machineConfig } from './config';
import type {
  LineWin,
  MachineConfig,
  SessionStats,
  SpinResult,
  SymbolId,
  TruthAnnotation,
} from './types';

const WILD: SymbolId = 'wild';
const SCATTER: SymbolId = 'scatter';

export const getVisibleWindow = (
  reel: SymbolId[],
  stop: number,
): [SymbolId, SymbolId, SymbolId] => {
  const size = reel.length;
  return [
    reel[stop % size],
    reel[(stop + 1) % size],
    reel[(stop + 2) % size],
  ];
};

const evaluateLine = (
  config: MachineConfig,
  visibleGrid: SymbolId[][],
  paylineIndex: number,
  totalBet: number,
): LineWin | null => {
  const payline = config.paylines[paylineIndex];
  const cells = payline.rows.map((row, reel) => ({
    reel,
    row,
    symbol: visibleGrid[reel][row],
  }));

  const baseSymbol =
    cells.find((cell) => cell.symbol !== WILD && cell.symbol !== SCATTER)?.symbol ??
    (cells.every((cell) => cell.symbol === WILD) ? WILD : undefined);
  if (!baseSymbol) {
    return null;
  }

  let count = 0;
  const matchedCells: LineWin['cells'] = [];
  for (const cell of cells) {
    if (cell.symbol === baseSymbol || cell.symbol === WILD) {
      count += 1;
      matchedCells.push({ reel: cell.reel, row: cell.row });
    } else {
      break;
    }
  }

  if (count < 3) {
    return null;
  }

  const payoutMultiplier =
    config.symbols[baseSymbol].payoutMultiplier[count as 3 | 4 | 5] ?? 0;
  if (payoutMultiplier === 0) {
    return null;
  }

  return {
    paylineId: payline.id,
    symbolId: baseSymbol,
    count: count as 3 | 4 | 5,
    payout: payoutMultiplier * totalBet,
    cells: matchedCells,
  };
};

const countSymbol = (grid: SymbolId[][], target: SymbolId) =>
  grid.flat().filter((symbol) => symbol === target).length;

const buildAnnotations = (
  result: Omit<SpinResult, 'annotations'>,
  config: MachineConfig,
  stats: SessionStats,
): TruthAnnotation[] => {
  const annotations: TruthAnnotation[] = [];

  if (result.isNearMiss) {
    annotations.push({
      id: 'near-miss',
      tone: 'warning',
      title: 'Near misses feel charged, but they do not predict the next spin.',
      body: 'The reels are sampled from weighted strips every time. A dramatic almost-hit is emotional design, not stored momentum.',
    });
  }

  if (result.isWin && result.totalWin >= result.totalBet * 20) {
    annotations.push({
      id: 'big-win',
      tone: 'celebration',
      title: 'Variance can briefly lift a session above expectation.',
      body: 'A large hit is real for this spin, but it does not make future outcomes more generous.',
    });
  }

  const delta = stats.sessionRtp - config.targetRtp;
  if (stats.totalSpins >= 10) {
    annotations.push({
      id: 'variance-context',
      tone: 'insight',
      title:
        delta >= 0
          ? 'This session is currently running above the long-run target.'
          : 'This session is currently running below the long-run target.',
      body:
        'Short and medium sessions swing widely. Session RTP can drift a lot before gradually converging over many more spins.',
    });
  }

  if (!result.isWin && stats.currentDrought >= 8) {
    annotations.push({
      id: 'drought',
      tone: 'insight',
      title: 'A dry spell can happen naturally inside random data.',
      body: 'Losing streaks do not create a future "payback" obligation. Random sequences often cluster in ways humans overread.',
    });
  }

  return annotations;
};

export const spinOnce = (
  seed: number,
  spinIndex: number,
  betLevel: number,
  config: MachineConfig = machineConfig,
  stats: SessionStats,
): SpinResult => {
  const rng = createSeededRng(seed);
  const stops = config.reels.map((reel) => rng.nextInt(reel.length));
  const visibleGrid = config.reels.map((reel, reelIndex) =>
    getVisibleWindow(reel, stops[reelIndex]),
  );

  const lineWins = config.paylines
    .map((_, paylineIndex) => evaluateLine(config, visibleGrid, paylineIndex, betLevel))
    .filter(Boolean) as LineWin[];

  const scatterCount = countSymbol(visibleGrid, SCATTER);
  const scatterPayout =
    config.symbols.scatter.payoutMultiplier[
      Math.min(5, scatterCount) as 3 | 4 | 5
    ] ?? 0;
  if (scatterCount >= 3 && scatterPayout > 0) {
    lineWins.push({
      paylineId: 0,
      symbolId: SCATTER,
      count: Math.min(5, scatterCount) as 3 | 4 | 5,
      payout: scatterPayout * betLevel,
      cells: visibleGrid.flatMap((reel, reelIndex) =>
        reel
          .map((symbol, row) => ({ symbol, reel: reelIndex, row }))
          .filter((cell) => cell.symbol === SCATTER)
          .map(({ reel, row }) => ({ reel, row })),
      ),
    });
  }

  const totalWin = lineWins.reduce((sum, win) => sum + win.payout, 0);
  const isNearMiss =
    !lineWins.length &&
    (scatterCount === 2 ||
      config.paylines.some((payline) => {
        const symbolsOnLine = payline.rows.map((row, reel) => visibleGrid[reel][row]);
        const firstSymbol = symbolsOnLine.find((symbol) => symbol !== WILD);
        if (!firstSymbol || firstSymbol === SCATTER) return false;
        let chain = 0;
        for (const symbol of symbolsOnLine) {
          if (symbol === firstSymbol || symbol === WILD) chain += 1;
          else break;
        }
        return chain === 2;
      }));

  const partial: Omit<SpinResult, 'annotations'> = {
    seed,
    spinIndex,
    stops,
    visibleGrid,
    lineWins,
    totalWin,
    totalBet: betLevel,
    isWin: totalWin > 0,
    isBonus: scatterCount >= 3,
    isNearMiss,
    matchedSymbols: [...new Set(lineWins.map((win) => win.symbolId))],
  };

  return {
    ...partial,
    annotations: buildAnnotations(partial, config, stats),
  };
};

export const createEmptySessionStats = (): SessionStats => ({
  totalSpins: 0,
  totalWagered: 0,
  totalReturned: 0,
  netResult: 0,
  sessionRtp: 0,
  hitFrequency: 0,
  bonusTriggerFrequency: 0,
  largestWin: 0,
  currentStreak: 0,
  currentDrought: 0,
  longestDrought: 0,
  averagePayoutPerSpin: 0,
  nearMissCount: 0,
  longestLosingStreak: 0,
  bestRun: 0,
});

export const updateSessionStats = (
  previous: SessionStats,
  result: SpinResult,
): SessionStats => {
  const totalSpins = previous.totalSpins + 1;
  const totalWagered = previous.totalWagered + result.totalBet;
  const totalReturned = previous.totalReturned + result.totalWin;
  const currentStreak = result.isWin ? previous.currentStreak + 1 : 0;
  const currentDrought = result.isWin ? 0 : previous.currentDrought + 1;
  const netResult = totalReturned - totalWagered;

  return {
    totalSpins,
    totalWagered,
    totalReturned,
    netResult,
    sessionRtp: totalWagered === 0 ? 0 : totalReturned / totalWagered,
    hitFrequency:
      ((previous.hitFrequency * previous.totalSpins) + (result.isWin ? 1 : 0)) / totalSpins,
    bonusTriggerFrequency:
      ((previous.bonusTriggerFrequency * previous.totalSpins) +
        (result.isBonus ? 1 : 0)) /
      totalSpins,
    largestWin: Math.max(previous.largestWin, result.totalWin),
    currentStreak,
    currentDrought,
    longestDrought: Math.max(previous.longestDrought, currentDrought),
    averagePayoutPerSpin: totalReturned / totalSpins,
    nearMissCount: previous.nearMissCount + (result.isNearMiss ? 1 : 0),
    longestLosingStreak: Math.max(previous.longestLosingStreak, currentDrought),
    bestRun: Math.max(previous.bestRun, currentStreak),
  };
};

export const mergeSpinIntoStats = updateSessionStats;
