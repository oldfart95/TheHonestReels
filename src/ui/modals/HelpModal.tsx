import { fullDisclaimer } from '../../content/disclaimer';
import { machineConfig } from '../../engine/config';
import { ModalFrame } from './ModalFrame';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export const HelpModal = ({ open, onClose }: HelpModalProps) => (
  <ModalFrame open={open} onClose={onClose} title="Help & About">
    <div className="space-y-5 text-emerald-50/85">
      <p className="rounded-2xl border border-gold/20 bg-gold/10 p-4 text-sm leading-7 text-gold">
        {fullDisclaimer}
      </p>
      <p>
        The Honest Reels is a luxury-styled probability simulator. It uses weighted reel strips,
        paylines, and a deterministic seeded RNG so the machine can look dazzling while staying
        mathematically inspectable.
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-sm font-semibold text-gold">Target RTP</div>
          <div className="mt-2 text-2xl">{(machineConfig.targetRtp * 100).toFixed(1)}%</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-sm font-semibold text-gold">Hit Frequency</div>
          <div className="mt-2 text-2xl">{(machineConfig.hitFrequency * 100).toFixed(1)}%</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-sm font-semibold text-gold">Volatility</div>
          <div className="mt-2 text-2xl">{machineConfig.volatility}</div>
        </div>
      </div>
    </div>
  </ModalFrame>
);
