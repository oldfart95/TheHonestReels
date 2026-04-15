import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { machineConfig } from '../../engine/config';
import type { LifetimeStats, SessionStats, SpinResult } from '../../engine/types';
import {
  buildDistribution,
  buildExpectationSeries,
  buildLossStreakDistribution,
  buildPayoutHistogram,
  buildRareAppearanceLog,
  buildRareAppearanceSeries,
  buildRtpSeries,
  buildSessionSummary,
  buildSymbolFrequencyData,
  downsampleSeries,
  getVolatilityReadout,
} from '../../utils/charts';
import { formatPercent, formatSigned } from '../../utils/format';
import { InfoCard } from '../components/InfoCard';

interface StatisticsLabProps {
  sessionStats: SessionStats;
  lifetimeStats: LifetimeStats;
  spinHistory: SpinResult[];
}

export const StatisticsLab = ({
  sessionStats,
  lifetimeStats,
  spinHistory,
}: StatisticsLabProps) => {
  const series = downsampleSeries(buildRtpSeries(spinHistory));
  const expectationSeries = downsampleSeries(
    buildExpectationSeries(spinHistory, machineConfig.targetRtp).map((point) => ({
      spin: point.spin,
      bankroll: point.actualReturn,
      rtp: point.theoreticalReturn,
    })),
  );
  const rareAppearanceSeries = downsampleSeries(
    buildRareAppearanceSeries(spinHistory).map((point) => ({
      spin: point.spin,
      bankroll: point.rareSymbols,
      rtp: point.legendarySymbols,
    })),
  );
  const histogram = buildPayoutHistogram(spinHistory);
  const frequencyData = buildSymbolFrequencyData(
    spinHistory,
    Object.fromEntries(
      Object.entries(machineConfig.symbols).map(([id, symbol]) => [
        id,
        symbol.appearanceRateEstimate,
      ]),
    ) as Record<keyof typeof machineConfig.symbols, number>,
  );
  const winDistribution = buildDistribution(spinHistory, 'isWin');
  const droughtDistribution = buildLossStreakDistribution(spinHistory);
  const rareLog = buildRareAppearanceLog(spinHistory);
  const volatilityReadout = getVolatilityReadout(spinHistory);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InfoCard label="Total Spins" value={sessionStats.totalSpins.toLocaleString()} />
        <InfoCard label="Session RTP" value={formatPercent(sessionStats.sessionRtp)} />
        <InfoCard label="Net Result" value={formatSigned(sessionStats.netResult)} />
        <InfoCard
          label="Near Misses"
          value={sessionStats.nearMissCount.toLocaleString()}
          detail="Emotionally salient, mathematically non-predictive."
        />
        <InfoCard label="Hit Frequency" value={formatPercent(sessionStats.hitFrequency)} />
        <InfoCard label="Bonus Frequency" value={formatPercent(sessionStats.bonusTriggerFrequency)} />
        <InfoCard label="Largest Win" value={sessionStats.largestWin.toFixed(2)} />
        <InfoCard label="Longest Drought" value={sessionStats.longestDrought.toLocaleString()} />
        <InfoCard label="Longest Losing Streak" value={sessionStats.longestLosingStreak.toLocaleString()} />
        <InfoCard label="Best Run" value={sessionStats.bestRun.toLocaleString()} />
        <InfoCard label="Average Return / Spin" value={sessionStats.averagePayoutPerSpin.toFixed(2)} />
        <InfoCard label="Volatility Readout" value={volatilityReadout} />
      </div>

      <div className="grid gap-4 xl:grid-cols-4">
        <InfoCard
          label="Lifetime Spins"
          value={lifetimeStats.totalSpins.toLocaleString()}
          detail="Persisted in localStorage."
        />
        <InfoCard label="Lifetime RTP" value={formatPercent(lifetimeStats.sessionRtp)} />
        <InfoCard label="Lifetime Near Misses" value={lifetimeStats.nearMissCount.toLocaleString()} />
        <InfoCard label="Lifetime Largest Win" value={lifetimeStats.largestWin.toFixed(2)} />
      </div>

      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 text-sm leading-7 text-emerald-50/80">
        {buildSessionSummary(sessionStats, machineConfig.targetRtp)}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
          <div className="mb-4 text-sm font-semibold text-gold">RTP Over Time</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="rtpGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f2d391" stopOpacity={0.7} />
                    <stop offset="100%" stopColor="#f2d391" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="spin" stroke="#d1fae5" />
                <YAxis stroke="#d1fae5" />
                <Tooltip />
                <Area type="monotone" dataKey="rtp" stroke="#f2d391" fill="url(#rtpGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
          <div className="mb-4 text-sm font-semibold text-gold">Bankroll Curve</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="bankrollGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3db985" stopOpacity={0.65} />
                    <stop offset="100%" stopColor="#3db985" stopOpacity={0.06} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="spin" stroke="#d1fae5" />
                <YAxis stroke="#d1fae5" />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="bankroll"
                  stroke="#3db985"
                  fill="url(#bankrollGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
          <div className="mb-4 text-sm font-semibold text-gold">Payout Distribution</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histogram}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="bucket" stroke="#d1fae5" />
                <YAxis stroke="#d1fae5" />
                <Tooltip />
                <Bar dataKey="count" fill="#c8a86c" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
          <div className="mb-4 text-sm font-semibold text-gold">Symbol Frequency: Actual vs Expected</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={frequencyData}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="symbol" stroke="#d1fae5" />
                <YAxis stroke="#d1fae5" />
                <Tooltip formatter={(value: number) => formatPercent(value, 2)} />
                <Bar dataKey="actual" fill="#3db985" />
                <Bar dataKey="expected" fill="#f2d391" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
          <div className="mb-4 text-sm font-semibold text-gold">Winning Streak Distribution</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={winDistribution}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="length" stroke="#d1fae5" />
                <YAxis stroke="#d1fae5" />
                <Tooltip />
                <Bar dataKey="count" fill="#60a5fa" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
          <div className="mb-4 text-sm font-semibold text-gold">Drought Distribution</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={droughtDistribution}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="length" stroke="#d1fae5" />
                <YAxis stroke="#d1fae5" />
                <Tooltip />
                <Bar dataKey="count">
                  {droughtDistribution.map((entry) => (
                    <Cell key={entry.length} fill="#f59e0b" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
          <div className="mb-4 text-sm font-semibold text-gold">
            Actual Returned vs Theoretical Expectation
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={expectationSeries}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="spin" stroke="#d1fae5" />
                <YAxis stroke="#d1fae5" />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="bankroll"
                  name="Actual returned"
                  stroke="#3db985"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="rtp"
                  name="Theoretical returned"
                  stroke="#f2d391"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
          <div className="mb-4 text-sm font-semibold text-gold">Rare Symbol Appearance Pressure</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rareAppearanceSeries}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="spin" stroke="#d1fae5" />
                <YAxis stroke="#d1fae5" />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="bankroll"
                  name="Rare symbols"
                  stroke="#60a5fa"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="rtp"
                  name="Legendary symbols"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-semibold text-gold">Outcome vs Theory Snapshot</div>
          <div className="mt-4 grid gap-3 text-sm text-emerald-50/80">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              Actual outcomes vs expectation delta:{' '}
              {formatSigned(
                sessionStats.totalReturned -
                  sessionStats.totalWagered * machineConfig.targetRtp,
              )}
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              Session below/above target by:{' '}
              {formatPercent(sessionStats.sessionRtp - machineConfig.targetRtp)}
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              Bonus trigger count:{' '}
              {Math.round(sessionStats.totalSpins * sessionStats.bonusTriggerFrequency)}
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              Near-miss share of spins:{' '}
              {formatPercent(
                sessionStats.totalSpins === 0
                  ? 0
                  : sessionStats.nearMissCount / sessionStats.totalSpins,
              )}
            </div>
          </div>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-semibold text-gold">Rare Appearance Log</div>
          <div className="mt-4 grid gap-3">
            {rareLog.length ? (
              rareLog.map((entry) => (
                <div
                  key={entry.spin}
                  className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-emerald-50/80 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <div className="font-semibold text-white">Spin {entry.spin}</div>
                    <div className="mt-1">
                      {entry.symbols.map((symbol) => machineConfig.symbols[symbol].shortLabel).join(' • ')}
                    </div>
                  </div>
                  <div className="rounded-full border border-gold/20 bg-gold/10 px-3 py-1 text-gold">
                    Return {entry.totalWin.toFixed(2)}
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-emerald-50/70">
                Run a few more spins to populate the rare-symbol log.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
