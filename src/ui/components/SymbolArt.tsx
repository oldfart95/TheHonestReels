import {
  Bird,
  Compass,
  Crown,
  Flower2,
  Leaf,
  Sparkles,
  Star,
  Trees,
  type LucideIcon,
} from 'lucide-react';
import type { SymbolId } from '../../engine/types';

const iconMap: Record<SymbolId, LucideIcon> = {
  rose: Flower2,
  ivy: Leaf,
  orchid: Trees,
  sunbird: Bird,
  compass: Compass,
  lantern: Sparkles,
  wild: Crown,
  scatter: Star,
};

export const SymbolArt = ({ symbolId }: { symbolId: SymbolId }) => {
  const Icon = iconMap[symbolId];

  return (
    <div className="relative flex items-center justify-center">
      <div className="absolute h-14 w-14 rounded-full bg-white/25 blur-md" />
      <div className="absolute h-20 w-20 rounded-full border border-white/20" />
      <Icon className="relative z-10 h-10 w-10 drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)] md:h-12 md:w-12" />
    </div>
  );
};
