import type {
  ChartPoint,
  ExpectationPoint,
  RareAppearancePoint,
  SessionStats,
  SpinResult,
  SymbolId,
} from '../engine/types';

export const buildRtpSeries = (results: SpinResult[]): ChartPoint[] => {
  let wagered = 0;
  let returned = 0;
  let bankroll = 0;

  return results.map((result, index) => {
    wagered += result.totalBet;
    returned += result.totalWin;
    bankroll += result.totalWin - result.totalBet;

    return {
      spin: index + 1,
      rtp: wagered === 0 ? 0 : returned / wagered,
      bankroll,
    };
  });
};

export const downsampleSeries = (series: ChartPoint[], maxPoints = 240) => {
  if (series.length <= maxPoints) return series;
  const step = Math.ceil(series.length / maxPoints);
  return series.filter((_, index) => index % step === 0 || index === series.length - 1);
};

export const buildPayoutHistogram = (results: SpinResult[]) => {
  const buckets = [
    { label: '0', min: 0, max: 0 },
    { label: '0-5', min: 0.01, max: 5 },
    { label: '5-20', min: 5.01, max: 20 },
    { label: '20-50', min: 20.01, max: 50 },
    { label: '50+', min: 50.01, max: Number.POSITIVE_INFINITY },
  ];

  return buckets.map((bucket) => ({
    bucket: bucket.label,
    count: results.filter(
      (result) => result.totalWin >= bucket.min && result.totalWin <= bucket.max,
    ).length,
  }));
};

export const buildSymbolFrequencyData = (
  results: SpinResult[],
  expectedRates: Record<SymbolId, number>,
) => {
  const totalVisibleSymbols = results.length * 15;
  const counts = results
    .flatMap((result) => result.visibleGrid.flat())
    .reduce<Record<string, number>>((acc, symbol) => {
      acc[symbol] = (acc[symbol] ?? 0) + 1;
      return acc;
    }, {});

  return (Object.keys(expectedRates) as SymbolId[]).map((symbol) => ({
    symbol,
    actual: totalVisibleSymbols ? (counts[symbol] ?? 0) / totalVisibleSymbols : 0,
    expected: expectedRates[symbol],
  }));
};

export const buildDistribution = (results: SpinResult[], key: 'isWin' | 'isNearMiss') => {
  let streak = 0;
  const output: Array<{ length: number; count: number }> = [];

  results.forEach((result) => {
    if (result[key]) {
      streak += 1;
    } else if (streak > 0) {
      const existing = output.find((item) => item.length === streak);
      if (existing) existing.count += 1;
      else output.push({ length: streak, count: 1 });
      streak = 0;
    }
  });

  return output.sort((a, b) => a.length - b.length);
};

export const buildLossStreakDistribution = (results: SpinResult[]) => {
  let streak = 0;
  const output: Array<{ length: number; count: number }> = [];

  results.forEach((result) => {
    if (!result.isWin) {
      streak += 1;
    } else if (streak > 0) {
      const existing = output.find((item) => item.length === streak);
      if (existing) existing.count += 1;
      else output.push({ length: streak, count: 1 });
      streak = 0;
    }
  });

  if (streak > 0) {
    const existing = output.find((item) => item.length === streak);
    if (existing) existing.count += 1;
    else output.push({ length: streak, count: 1 });
  }

  return output.sort((a, b) => a.length - b.length);
};

export const buildExpectationSeries = (
  results: SpinResult[],
  targetRtp: number,
): ExpectationPoint[] => {
  let actualReturn = 0;
  let theoreticalReturn = 0;

  return results.map((result, index) => {
    actualReturn += result.totalWin;
    theoreticalReturn += result.totalBet * targetRtp;

    return {
      spin: index + 1,
      actualReturn,
      theoreticalReturn,
    };
  });
};

export const buildRareAppearanceSeries = (results: SpinResult[]): RareAppearancePoint[] =>
  results.map((result, index) => {
    const rareSymbols = result.visibleGrid
      .flat()
      .filter((symbol) => symbol === 'compass' || symbol === 'lantern').length;
    const legendarySymbols = result.visibleGrid
      .flat()
      .filter((symbol) => symbol === 'wild' || symbol === 'scatter').length;

    return {
      spin: index + 1,
      rareSymbols,
      legendarySymbols,
    };
  });

export const buildRareAppearanceLog = (results: SpinResult[]) =>
  results
    .filter((result) =>
      result.visibleGrid
        .flat()
        .some((symbol) => symbol === 'wild' || symbol === 'scatter' || symbol === 'lantern'),
    )
    .slice(-12)
    .reverse()
    .map((result) => ({
      spin: result.spinIndex,
      totalWin: result.totalWin,
      symbols: [...new Set(result.visibleGrid.flat())].filter((symbol) =>
        ['wild', 'scatter', 'lantern', 'compass'].includes(symbol),
      ),
    }));

export const getVolatilityReadout = (results: SpinResult[]) => {
  if (results.length < 2) return 'Warming up';
  const average =
    results.reduce((sum, result) => sum + result.totalWin, 0) / results.length;
  const variance =
    results.reduce((sum, result) => sum + (result.totalWin - average) ** 2, 0) /
    results.length;
  const stdDev = Math.sqrt(variance);

  if (stdDev > average * 3 + 5) return 'High swing';
  if (stdDev > average * 1.8 + 2) return 'Moderate swing';
  return 'Tighter than usual';
};

export const buildSessionSummary = (stats: SessionStats, targetRtp: number) => {
  const delta = stats.sessionRtp - targetRtp;
  if (stats.totalSpins < 10) {
    return 'Very small sample. Early results can swing dramatically before they resemble the long-run design.';
  }
  if (delta > 0.08) {
    return 'This session is running materially above the long-run target. That is variance, not evidence of a favorable cycle.';
  }
  if (delta < -0.08) {
    return 'This session is running materially below the long-run target. Dry spells and harsh samples happen naturally in volatile designs.';
  }
  return 'This session is currently hovering near the long-run target, though the path there can still look patterned spin to spin.';
};
