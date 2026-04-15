import { motion } from 'framer-motion';
import type { SymbolDefinition } from '../../engine/types';
import { SymbolArt } from './SymbolArt';

interface SymbolTileProps {
  symbol: SymbolDefinition;
  highlighted?: boolean;
  interactive?: boolean;
  onClick?: () => void;
  truthMode?: boolean;
}

const rarityLabel = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  legendary: 'Legendary',
};

export const SymbolTile = ({
  symbol,
  highlighted,
  interactive,
  onClick,
  truthMode,
}: SymbolTileProps) => (
  <motion.button
    type="button"
    whileHover={interactive ? { y: -2, scale: 1.02 } : undefined}
    onClick={onClick}
    className={`relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-[1.6rem] border border-white/10 bg-gradient-to-br ${symbol.accent} px-2 text-center text-night shadow-xl backdrop-blur-sm transition ${
      highlighted ? 'ring-2 ring-gold/80 shadow-glow' : ''
    } ${interactive ? 'cursor-pointer' : 'cursor-default'}`}
  >
    <div className="absolute inset-0 bg-cabinet-sheen opacity-70" />
    <div className="absolute inset-x-5 top-2 h-5 rounded-full bg-white/25 blur-sm" />
    <div className="relative z-10 text-[0.7rem] font-semibold uppercase tracking-[0.35em] text-night/70">
      {symbol.rarity}
    </div>
    <div className="relative z-10 mt-3">
      <SymbolArt symbolId={symbol.id} />
    </div>
    <div className="relative z-10 mt-3 text-lg font-bold leading-tight md:text-xl">
      {symbol.shortLabel}
    </div>
    <div className="relative z-10 mt-1 text-[0.68rem] uppercase tracking-[0.28em] text-night/65">
      {symbol.flourish}
    </div>
    {truthMode ? (
      <div className="absolute bottom-2 rounded-full border border-night/15 bg-white/30 px-2 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-night/75">
        {rarityLabel[symbol.rarity]}
      </div>
    ) : null}
  </motion.button>
);
