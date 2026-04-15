import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface ModalFrameProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export const ModalFrame = ({ open, title, onClose, children }: ModalFrameProps) => (
  <AnimatePresence>
    {open ? (
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          className="max-h-[88vh] w-full max-w-5xl overflow-auto rounded-[2rem] border border-gold/20 bg-[#071211]/95 p-6 shadow-cabinet"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl text-gold">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/10 px-3 py-1 text-sm text-emerald-50"
            >
              Close
            </button>
          </div>
          {children}
        </motion.div>
      </motion.div>
    ) : null}
  </AnimatePresence>
);
