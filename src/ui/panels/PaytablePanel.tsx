import { machineConfig } from '../../engine/config';
import { formatPercent } from '../../utils/format';

interface PaytablePanelProps {
  onInspect: (symbolId: keyof typeof machineConfig.symbols) => void;
}

export const PaytablePanel = ({ onInspect }: PaytablePanelProps) => (
  <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
    <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
      <div className="text-xs uppercase tracking-[0.4em] text-gold/80">Symbol Registry</div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {(Object.keys(machineConfig.symbols) as Array<keyof typeof machineConfig.symbols>).map(
          (symbolId) => {
            const symbol = machineConfig.symbols[symbolId];
            return (
              <button
                key={symbolId}
                type="button"
                onClick={() => onInspect(symbolId)}
                className="rounded-[1.5rem] border border-white/10 bg-black/20 p-4 text-left transition hover:border-gold/50"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="font-semibold text-white">{symbol.displayName}</div>
                  <div className="text-xs uppercase tracking-[0.25em] text-gold">
                    {symbol.rarity}
                  </div>
                </div>
                <div className="mt-3 text-sm text-emerald-50/75">{symbol.description}</div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-sm text-emerald-50/70">
                  <div>3: {symbol.payoutMultiplier[3] ?? '-'}</div>
                  <div>4: {symbol.payoutMultiplier[4] ?? '-'}</div>
                  <div>5: {symbol.payoutMultiplier[5] ?? '-'}</div>
                </div>
              </button>
            );
          },
        )}
      </div>
    </div>
    <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
      <div className="text-xs uppercase tracking-[0.4em] text-gold/80">Machine Odds Snapshot</div>
      <div className="mt-4 space-y-3 text-sm text-emerald-50/80">
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          Target RTP: <span className="font-semibold text-white">{formatPercent(machineConfig.targetRtp)}</span>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          Hit frequency:{' '}
          <span className="font-semibold text-white">{formatPercent(machineConfig.hitFrequency)}</span>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          Bonus frequency:{' '}
          <span className="font-semibold text-white">{formatPercent(machineConfig.bonusFrequency)}</span>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          Paylines: <span className="font-semibold text-white">{machineConfig.paylines.length}</span>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          Weighted strip length per reel:{' '}
          <span className="font-semibold text-white">
            {machineConfig.reels.map((reel) => reel.length).join(' / ')}
          </span>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          <div className="font-semibold text-white">Weighted visible symbol odds</div>
          <div className="mt-3 grid gap-2">
            {(Object.keys(machineConfig.symbols) as Array<keyof typeof machineConfig.symbols>).map(
              (symbolId) => {
                const stops = machineConfig.reels.reduce(
                  (sum, reel) => sum + reel.filter((symbol) => symbol === symbolId).length,
                  0,
                );
                const totalStops = machineConfig.reels.reduce(
                  (sum, reel) => sum + reel.length,
                  0,
                );
                return (
                  <div key={symbolId} className="flex items-center justify-between gap-4">
                    <span>{machineConfig.symbols[symbolId].shortLabel}</span>
                    <span className="font-semibold text-gold">
                      {formatPercent(stops / totalStops, 2)}
                    </span>
                  </div>
                );
              },
            )}
          </div>
        </div>
      </div>
    </div>
  </div>
);
