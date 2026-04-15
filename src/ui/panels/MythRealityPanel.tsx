import { mythRealityCards } from '../../content/mythReality';

export const MythRealityPanel = () => (
  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
    {mythRealityCards.map((card) => (
      <article key={card.myth} className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
        <div className="text-xs uppercase tracking-[0.35em] text-gold/75">Myth</div>
        <h3 className="mt-2 text-lg font-semibold text-white">{card.myth}</h3>
        <div className="mt-5 text-xs uppercase tracking-[0.35em] text-emerald-200/70">Reality</div>
        <p className="mt-2 text-sm leading-7 text-emerald-50/80">{card.reality}</p>
      </article>
    ))}
  </div>
);
