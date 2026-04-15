import { motion } from 'framer-motion';
import { machineConfig } from '../../engine/config';
import type { SpinResult } from '../../engine/types';
import { SymbolTile } from './SymbolTile';

interface ReelGridProps {
  result: SpinResult | null;
  truthMode: boolean;
  reducedMotion: boolean;
  onSymbolInspect: (symbolId: keyof typeof machineConfig.symbols) => void;
}

const initialGrid = machineConfig.reels.map((reel) => [reel[0], reel[1], reel[2]]);

export const ReelGrid = ({
  result,
  truthMode,
  reducedMotion,
  onSymbolInspect,
}: ReelGridProps) => {
  const visibleGrid = result?.visibleGrid ?? initialGrid;
  const winningCells = new Set(
    result?.lineWins.flatMap((win) => win.cells.map((cell) => `${cell.reel}-${cell.row}`)) ?? [],
  );

  return (
    <div className="relative rounded-[2rem] border border-gold/20 bg-black/30 p-4 shadow-cabinet">
      <div className="absolute inset-0 rounded-[2rem] bg-[radial-gradient(circle_at_top,rgba(242,211,145,0.18),transparent_45%)]" />
      <div className="relative grid grid-cols-5 gap-3">
        {visibleGrid.map((column, reelIndex) => (
          <motion.div
            key={reelIndex}
            animate={reducedMotion ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 0.55, delay: reelIndex * 0.07 }}
            className="grid gap-3"
          >
            {column.map((symbolId, row) => (
              <SymbolTile
                key={`${reelIndex}-${row}-${symbolId}`}
                symbol={machineConfig.symbols[symbolId]}
                highlighted={winningCells.has(`${reelIndex}-${row}`)}
                interactive
                truthMode={truthMode}
                onClick={() => onSymbolInspect(symbolId)}
              />
            ))}
          </motion.div>
        ))}
      </div>
      {truthMode && result ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-emerald-50/90">
          <div className="font-semibold text-gold">Truth Mode</div>
          <div className="mt-1">
            {result.isWin
              ? `This spin returned ${result.totalWin.toFixed(2)} on a ${result.totalBet.toFixed(
                  2,
                )} simulation bet.`
              : 'This spin produced no payout. The next spin will still sample fresh weighted stops.'}
          </div>
        </div>
      ) : null}
    </div>
  );
};
