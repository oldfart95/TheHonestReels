import { machineConfig } from '../../engine/config';
import { formatPercent } from '../../utils/format';
import { ModalFrame } from './ModalFrame';

interface PaytableModalProps {
  open: boolean;
  onClose: () => void;
  onInspect: (symbolId: keyof typeof machineConfig.symbols) => void;
}

export const PaytableModal = ({ open, onClose, onInspect }: PaytableModalProps) => (
  <ModalFrame open={open} onClose={onClose} title="Paytable + Symbol Truth Data">
    <div className="grid gap-4 md:grid-cols-2">
      {(Object.keys(machineConfig.symbols) as Array<keyof typeof machineConfig.symbols>).map(
        (symbolId) => {
          const symbol = machineConfig.symbols[symbolId];
          return (
            <button
              key={symbolId}
              type="button"
              onClick={() => onInspect(symbolId)}
              className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-left transition hover:border-gold/50"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-lg font-semibold text-white">{symbol.displayName}</div>
                  <div className="mt-1 text-sm text-gold">{symbol.rarity}</div>
                </div>
                <div className="text-sm text-emerald-50/70">
                  Rate {formatPercent(symbol.appearanceRateEstimate)}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-sm text-emerald-50/80">
                <div>3x: {symbol.payoutMultiplier[3] ?? '-'}</div>
                <div>4x: {symbol.payoutMultiplier[4] ?? '-'}</div>
                <div>5x: {symbol.payoutMultiplier[5] ?? '-'}</div>
              </div>
              <div className="mt-3 text-sm text-emerald-50/70">{symbol.description}</div>
            </button>
          );
        },
      )}
    </div>
  </ModalFrame>
);
