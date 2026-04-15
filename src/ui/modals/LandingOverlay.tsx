import { motion } from 'framer-motion';
import { fullDisclaimer } from '../../content/disclaimer';

interface LandingOverlayProps {
  visible: boolean;
  onBegin: () => void;
}

export const LandingOverlay = ({ visible, onBegin }: LandingOverlayProps) =>
  visible ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[radial-gradient(circle_at_top,rgba(61,185,133,0.18),rgba(0,0,0,0.92))] p-4 backdrop-blur-lg">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl rounded-[2.2rem] border border-gold/25 bg-[#071211]/90 p-8 shadow-cabinet"
      >
        <div className="text-xs uppercase tracking-[0.45em] text-gold/80">The Honest Reels</div>
        <h1 className="mt-4 font-display text-4xl text-white md:text-6xl">
          A premium cabinet that reveals its own math.
        </h1>
        <p className="mt-5 text-lg leading-8 text-emerald-50/80">
          Explore a beautifully crafted slot-style simulator built to make weighted reels, variance,
          myths, and randomness visible instead of hidden.
        </p>
        <p className="mt-6 rounded-[1.5rem] border border-gold/20 bg-gold/10 p-5 text-sm leading-7 text-gold">
          {fullDisclaimer}
        </p>
        <button
          type="button"
          onClick={onBegin}
          className="mt-8 rounded-full bg-gradient-to-r from-gold to-brass px-6 py-3 font-semibold text-night shadow-glow"
        >
          Begin The Experience
        </button>
      </motion.div>
    </div>
  ) : null;
