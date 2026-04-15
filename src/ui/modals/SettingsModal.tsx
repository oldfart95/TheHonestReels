import { ModalFrame } from './ModalFrame';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  truthMode: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  reducedMotionOverride: boolean;
  sessionSeed: number;
  onTruthModeChange: (value: boolean) => void;
  onSoundChange: (value: boolean) => void;
  onMusicChange: (value: boolean) => void;
  onReducedMotionChange: (value: boolean) => void;
  onSessionSeedChange: (value: number) => void;
}

const Toggle = ({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) => (
  <label className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
    <div>
      <div className="font-semibold text-white">{label}</div>
      <div className="mt-1 text-sm text-emerald-50/70">{description}</div>
    </div>
    <input
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      className="h-5 w-5 rounded border-white/20 bg-black/20 text-gold focus:ring-gold"
    />
  </label>
);

export const SettingsModal = (props: SettingsModalProps) => (
  <ModalFrame open={props.open} onClose={props.onClose} title="Settings">
    <div className="grid gap-4">
      <Toggle
        label="Truth Mode"
        description="Overlay rarity cues, variance commentary, and plain-English explanations on live results."
        checked={props.truthMode}
        onChange={props.onTruthModeChange}
      />
      <Toggle
        label="Sound Effects"
        description="Enable tactile UI, spin, and win sounds. Browser autoplay limits are handled gracefully."
        checked={props.soundEnabled}
        onChange={props.onSoundChange}
      />
      <Toggle
        label="Ambient Music"
        description="Loop a restrained glasshouse ambience underneath the cabinet."
        checked={props.musicEnabled}
        onChange={props.onMusicChange}
      />
      <Toggle
        label="Reduced Motion Override"
        description="Simplify reel and modal motion if you prefer a calmer presentation."
        checked={props.reducedMotionOverride}
        onChange={props.onReducedMotionChange}
      />
      <label className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="font-semibold text-white">Seeded Session</div>
        <div className="mt-1 text-sm text-emerald-50/70">
          Enter a whole-number seed to replay a deterministic sequence from a clean session.
        </div>
        <input
          type="number"
          min={1}
          step={1}
          defaultValue={props.sessionSeed}
          onBlur={(event) => {
            const nextSeed = Number.parseInt(event.target.value, 10);
            if (Number.isFinite(nextSeed) && nextSeed > 0 && nextSeed !== props.sessionSeed) {
              props.onSessionSeedChange(nextSeed);
            }
          }}
          className="mt-3 w-full rounded-xl border-white/10 bg-black/30 text-emerald-50 focus:border-gold focus:ring-gold"
        />
      </label>
    </div>
  </ModalFrame>
);
