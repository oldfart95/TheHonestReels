import { anatomySections } from '../../content/anatomy';
import { machineConfig } from '../../engine/config';

export const MachineAnatomyPanel = () => (
  <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
    <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
      <div className="text-xs uppercase tracking-[0.4em] text-gold/80">Reel Composition</div>
      <div className="mt-4 grid gap-3">
        {machineConfig.reels.map((reel, reelIndex) => {
          const counts = reel.reduce<Record<string, number>>((acc, symbol) => {
            acc[symbol] = (acc[symbol] ?? 0) + 1;
            return acc;
          }, {});
          return (
            <div key={reelIndex} className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="font-semibold text-white">Reel {reelIndex + 1}</div>
              <div className="mt-2 flex flex-wrap gap-2 text-sm text-emerald-50/75">
                {Object.entries(counts).map(([symbol, count]) => (
                  <span key={symbol} className="rounded-full border border-white/10 px-3 py-1">
                    {machineConfig.symbols[symbol as keyof typeof machineConfig.symbols].shortLabel}: {count}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
    <div className="grid gap-4">
      {anatomySections.map((section) => (
        <div key={section.title} className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
          <div className="font-semibold text-gold">{section.title}</div>
          <p className="mt-3 text-sm leading-7 text-emerald-50/80">{section.body}</p>
        </div>
      ))}
    </div>
  </div>
);
