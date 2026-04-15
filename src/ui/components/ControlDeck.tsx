import { Play, RotateCcw, Sparkles, TimerReset } from 'lucide-react';
import { machineConfig } from '../../engine/config';

interface ControlDeckProps {
  betLevel: number;
  turboMode: boolean;
  autoplayActive: boolean;
  onBetLevelChange: (value: number) => void;
  onSpin: () => void;
  onTurboToggle: () => void;
  onAutoplayToggle: () => void;
  onBatchRun: (count: number) => void;
  onReset: () => void;
}

const batchOptions = [100, 500, 1000, 10000, 100000];

export const ControlDeck = ({
  betLevel,
  turboMode,
  autoplayActive,
  onBetLevelChange,
  onSpin,
  onTurboToggle,
  onAutoplayToggle,
  onBatchRun,
  onReset,
}: ControlDeckProps) => (
  <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-cabinet backdrop-blur-xl">
    <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
      <div>
        <div className="text-xs uppercase tracking-[0.4em] text-gold/80">Simulation Bet</div>
        <div className="mt-3 flex flex-wrap gap-2">
          {machineConfig.betLevels.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onBetLevelChange(value)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                betLevel === value
                  ? 'border-gold bg-gold text-night'
                  : 'border-white/10 bg-black/20 text-emerald-50 hover:border-gold/50'
              }`}
            >
              {value.toFixed(0)} credits
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-2">
        <button
          type="button"
          onClick={onSpin}
          className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-gold to-brass px-4 py-4 font-semibold text-night shadow-glow"
        >
          <Play size={16} />
          Spin
        </button>
        <button
          type="button"
          onClick={onTurboToggle}
          className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-4 font-semibold ${
            turboMode ? 'border-gold bg-gold/20 text-gold' : 'border-white/10 bg-white/5 text-emerald-50'
          }`}
        >
          <Sparkles size={16} />
          Turbo
        </button>
        <button
          type="button"
          onClick={onAutoplayToggle}
          className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-4 font-semibold ${
            autoplayActive
              ? 'border-emerald-300 bg-emerald-400/15 text-emerald-100'
              : 'border-white/10 bg-white/5 text-emerald-50'
          }`}
        >
          <TimerReset size={16} />
          Auto
        </button>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-4 font-semibold text-emerald-50"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
    </div>
    <div className="mt-4">
      <div className="text-xs uppercase tracking-[0.4em] text-gold/80">Batch Simulation</div>
      <div className="mt-3 flex flex-wrap gap-2">
        {batchOptions.map((count) => (
          <button
            key={count}
            type="button"
            onClick={() => onBatchRun(count)}
            className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm font-semibold text-emerald-50 transition hover:border-gold/50 hover:bg-white/10"
          >
            {count.toLocaleString()} spins
          </button>
        ))}
      </div>
    </div>
  </div>
);
