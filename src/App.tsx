import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChartNoAxesCombined,
  CircleHelp,
  Fullscreen,
  PanelRightOpen,
  Settings2,
} from 'lucide-react';
import { machineConfig } from './engine/config';
import { fullDisclaimer, shortDisclaimer } from './content/disclaimer';
import { useAppStore } from './state/useAppStore';
import { audioEngine } from './utils/audio';
import { formatPercent, formatSigned } from './utils/format';
import { ControlDeck } from './ui/components/ControlDeck';
import { InfoCard } from './ui/components/InfoCard';
import { PanelTabs } from './ui/components/PanelTabs';
import { ReelGrid } from './ui/components/ReelGrid';
import { SymbolArt } from './ui/components/SymbolArt';
import { HelpModal } from './ui/modals/HelpModal';
import { LandingOverlay } from './ui/modals/LandingOverlay';
import { PaytableModal } from './ui/modals/PaytableModal';
import { SettingsModal } from './ui/modals/SettingsModal';
import { MachineAnatomyPanel } from './ui/panels/MachineAnatomyPanel';
import { MythRealityPanel } from './ui/panels/MythRealityPanel';
import { PaytablePanel } from './ui/panels/PaytablePanel';
import { StatisticsLab } from './ui/panels/StatisticsLab';

const App = () => {
  const state = useAppStore();
  const systemReducedMotion = useReducedMotion();
  const reducedMotion = systemReducedMotion || state.reducedMotionOverride;

  useEffect(() => {
    state.initialize();
  }, []);

  useEffect(() => {
    audioEngine.setMuted(!state.soundEnabled);
  }, [state.soundEnabled]);

  useEffect(() => {
    audioEngine.setMusic(state.musicEnabled);
  }, [state.musicEnabled]);

  useEffect(() => {
    if (!state.autoplayActive) return;
    const timeout = window.setTimeout(() => {
      const result = state.spin();
      if (result.isWin) {
        audioEngine.playWin(
          state.soundEnabled,
          result.totalWin >= state.betLevel * 20 ? 'large' : 'small',
        );
      } else {
        audioEngine.playSpin(state.soundEnabled);
      }
    }, state.turboMode ? 120 : 1450);
    return () => window.clearTimeout(timeout);
  }, [state.autoplayActive, state.spinHistory.length, state.turboMode]);

  const panel = useMemo(() => {
    if (state.activePanel === 'anatomy') return <MachineAnatomyPanel />;
    if (state.activePanel === 'myth') return <MythRealityPanel />;
    return <PaytablePanel onInspect={state.setSelectedSymbol} />;
  }, [state.activePanel]);

  const selectedSymbol = machineConfig.symbols[state.selectedSymbolId];

  const handleSpin = () => {
    audioEngine.playClick(state.soundEnabled);
    const result = state.spin();
    if (result.isWin) {
      audioEngine.playWin(
        state.soundEnabled,
        result.totalWin >= state.betLevel * 20 ? 'large' : 'small',
      );
    } else {
      audioEngine.playSpin(state.soundEnabled);
    }
  };

  const requestFullscreen = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    await document.documentElement.requestFullscreen?.();
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(21,77,61,0.5),rgba(8,19,19,1)_55%)] text-emerald-50">
      <div className="pointer-events-none fixed inset-0 opacity-45">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(242,211,145,0.045)_1px,transparent_1px),linear-gradient(0deg,rgba(242,211,145,0.04)_1px,transparent_1px)] bg-[size:72px_72px]" />
        <div className="absolute inset-x-0 top-0 h-56 bg-[linear-gradient(180deg,rgba(242,211,145,0.13),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(4,9,9,0.45)_72%)]" />
      </div>
      <LandingOverlay visible={state.landingVisible} onBegin={state.beginExperience} />
      <HelpModal open={state.modals.help} onClose={() => state.closeModal('help')} />
      <SettingsModal
        open={state.modals.settings}
        onClose={() => state.closeModal('settings')}
        truthMode={state.truthMode}
        soundEnabled={state.soundEnabled}
        musicEnabled={state.musicEnabled}
        reducedMotionOverride={state.reducedMotionOverride}
        sessionSeed={state.sessionSeed}
        onTruthModeChange={state.setTruthMode}
        onSoundChange={state.setSoundEnabled}
        onMusicChange={state.setMusicEnabled}
        onReducedMotionChange={state.setReducedMotionOverride}
        onSessionSeedChange={state.setSessionSeed}
      />
      <PaytableModal
        open={state.modals.paytable}
        onClose={() => state.closeModal('paytable')}
        onInspect={state.setSelectedSymbol}
      />
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 md:px-6 xl:px-10">
        <header className="flex flex-col gap-4 rounded-[2.25rem] border border-gold/15 bg-white/5 p-6 shadow-cabinet backdrop-blur-xl lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-xs uppercase tracking-[0.45em] text-gold/80">
              Gilded Botanical Observatory
            </div>
            <h1 className="mt-3 font-display text-4xl text-white md:text-6xl">
              The Honest Reels
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-emerald-50/78">
              A premium slot-style simulator built to expose weighted reels, variance, and the
              psychology of spectacle without hiding the math.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => state.openModal('help')}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold"
            >
              <span className="inline-flex items-center gap-2">
                <CircleHelp size={15} /> Help
              </span>
            </button>
            <button
              type="button"
              onClick={() => state.openModal('paytable')}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold"
            >
              <span className="inline-flex items-center gap-2">
                <PanelRightOpen size={15} /> Paytable
              </span>
            </button>
            <button
              type="button"
              onClick={() => state.openModal('stats')}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold"
            >
              <span className="inline-flex items-center gap-2">
                <ChartNoAxesCombined size={15} /> Statistics Lab
              </span>
            </button>
            <button
              type="button"
              onClick={() => state.openModal('settings')}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold"
            >
              <span className="inline-flex items-center gap-2">
                <Settings2 size={15} /> Settings
              </span>
            </button>
            <button
              type="button"
              onClick={requestFullscreen}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold"
            >
              <span className="inline-flex items-center gap-2">
                <Fullscreen size={15} /> Fullscreen
              </span>
            </button>
          </div>
        </header>

        <main className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <section className="space-y-6">
            <motion.div
              className="overflow-hidden rounded-[2.4rem] border border-gold/20 bg-[linear-gradient(180deg,rgba(59,30,13,0.95),rgba(10,30,27,0.96))] p-5 shadow-cabinet md:p-8"
              initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
              animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
            >
              <div className="rounded-[2.2rem] border border-gold/15 bg-[radial-gradient(circle_at_top,rgba(242,211,145,0.12),rgba(255,255,255,0.02)_40%,rgba(6,15,14,0.9))] p-4 md:p-6">
                <div className="mb-5 rounded-[1.8rem] border border-gold/15 bg-[linear-gradient(90deg,rgba(242,211,145,0.14),rgba(255,255,255,0.04),rgba(61,185,133,0.12))] px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-[0.65rem] uppercase tracking-[0.45em] text-gold/70">
                        Observatory Marquee
                      </div>
                      <div className="mt-2 font-display text-2xl text-white">
                        Weighted Reels. Visible Odds. No Hidden Agenda.
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-full border border-white/10 bg-black/20 px-4 py-2">
                      <div className="flex items-center gap-2 text-sm text-emerald-50/80">
                        <SymbolArt symbolId="wild" />
                      </div>
                      <div className="text-right text-xs uppercase tracking-[0.3em] text-gold/75">
                        Truth Mode Cabinet
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="text-xs uppercase tracking-[0.42em] text-gold/75">
                      Main Cabinet
                    </div>
                    <div className="mt-2 text-2xl font-semibold text-white">
                      Transparent Luxury, Visible Math
                    </div>
                  </div>
                  <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm">
                    Truth Mode:{' '}
                    <span className="font-semibold text-gold">
                      {state.truthMode ? 'On' : 'Off'}
                    </span>
                  </div>
                </div>
                <ReelGrid
                  result={state.lastSpin}
                  truthMode={state.truthMode}
                  reducedMotion={reducedMotion}
                  onSymbolInspect={state.setSelectedSymbol}
                />
                <div className="mt-6">
                  <ControlDeck
                    betLevel={state.betLevel}
                    turboMode={state.turboMode}
                    autoplayActive={state.autoplayActive}
                    onBetLevelChange={state.setBetLevel}
                    onSpin={handleSpin}
                    onTurboToggle={state.toggleTurbo}
                    onAutoplayToggle={() => state.setAutoplayActive(!state.autoplayActive)}
                    onBatchRun={state.runBatch}
                    onReset={state.resetSession}
                  />
                </div>
              </div>
            </motion.div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <InfoCard label="Spins" value={state.sessionStats.totalSpins.toLocaleString()} />
              <InfoCard label="Session RTP" value={formatPercent(state.sessionStats.sessionRtp)} />
              <InfoCard label="Net" value={formatSigned(state.sessionStats.netResult)} />
              <InfoCard label="Volatility" value={machineConfig.volatility} />
            </div>

            {state.truthMode && state.lastSpin ? (
              <div className="grid gap-3">
                {state.lastSpin.annotations.map((annotation) => (
                  <div
                    key={annotation.id}
                    className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4"
                  >
                    <div className="text-xs uppercase tracking-[0.35em] text-gold/75">
                      {annotation.tone}
                    </div>
                    <div className="mt-2 font-semibold text-white">{annotation.title}</div>
                    <p className="mt-2 text-sm leading-7 text-emerald-50/75">{annotation.body}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          <aside className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-cabinet">
              <div className="text-xs uppercase tracking-[0.4em] text-gold/80">
                Live Symbol Truth
              </div>
              <div className="mt-4 rounded-[1.5rem] border border-white/10 bg-black/20 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="rounded-[1.25rem] border border-white/10 bg-white/10 p-3 text-night">
                      <SymbolArt symbolId={selectedSymbol.id} />
                    </div>
                    <div>
                      <div className="text-2xl font-semibold text-white">
                        {selectedSymbol.displayName}
                      </div>
                      <div className="mt-1 text-sm uppercase tracking-[0.28em] text-gold">
                        {selectedSymbol.rarity}
                      </div>
                      <div className="mt-2 text-sm text-emerald-50/70">{selectedSymbol.flourish}</div>
                    </div>
                  </div>
                  <div className="rounded-full border border-gold/20 bg-gold/10 px-3 py-1 text-sm text-gold">
                    RTP share {(selectedSymbol.rtpContribution * 100).toFixed(1)}%
                  </div>
                </div>
                <p className="mt-4 text-sm leading-7 text-emerald-50/80">
                  {selectedSymbol.description}
                </p>
                <div className="mt-4 grid grid-cols-3 gap-3 text-sm text-emerald-50/80">
                  <div>3-kind: {selectedSymbol.payoutMultiplier[3] ?? '-'}</div>
                  <div>4-kind: {selectedSymbol.payoutMultiplier[4] ?? '-'}</div>
                  <div>5-kind: {selectedSymbol.payoutMultiplier[5] ?? '-'}</div>
                </div>
                <div className="mt-4 rounded-[1.25rem] border border-white/10 bg-white/5 p-4">
                  <div className="text-xs uppercase tracking-[0.35em] text-gold/75">
                    Statistical Class
                  </div>
                  <div className="mt-3 grid gap-2 text-sm text-emerald-50/75">
                    <div>
                      Estimated appearance rate: {formatPercent(selectedSymbol.appearanceRateEstimate)}
                    </div>
                    <div>
                      Reel presence:{' '}
                      {selectedSymbol.reelPresence
                        .map((present, index) => `R${index + 1}:${present ? 'Yes' : 'No'}`)
                        .join(' | ')}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-cabinet">
              <div className="text-xs uppercase tracking-[0.4em] text-gold/80">
                Transparent Session Snapshot
              </div>
              <div className="mt-4 grid gap-3 text-sm text-emerald-50/80">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  Total wagered: {state.sessionStats.totalWagered.toFixed(2)}
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  Total returned: {state.sessionStats.totalReturned.toFixed(2)}
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  Longest drought: {state.sessionStats.longestDrought.toLocaleString()} spins
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  Bonus trigger frequency:{' '}
                  {formatPercent(state.sessionStats.bonusTriggerFrequency)}
                </div>
              </div>
            </div>
          </aside>
        </main>

        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-cabinet">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.4em] text-gold/80">
                Education Panels
              </div>
              <div className="mt-2 text-2xl font-semibold text-white">
                Inspect the machine beyond the spectacle
              </div>
            </div>
            <PanelTabs activePanel={state.activePanel} onSelect={state.setActivePanel} />
          </div>
          <div className="mt-6">{panel}</div>
        </section>

        <footer className="rounded-[2rem] border border-gold/15 bg-black/25 p-5 text-sm leading-7 text-emerald-50/75">
          <div className="font-semibold text-gold">{shortDisclaimer}</div>
          <div className="mt-2">{fullDisclaimer}</div>
        </footer>
      </div>

      <AnimatePresence>
        {state.modals.stats ? (
          <motion.div
            className="fixed inset-0 z-50 overflow-auto bg-black/70 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="mx-auto max-w-7xl rounded-[2.5rem] border border-gold/20 bg-[#071211]/95 p-6 shadow-cabinet">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-[0.4em] text-gold/80">
                    Statistics Lab
                  </div>
                  <div className="mt-2 text-3xl font-semibold text-white">
                    Session data vs theoretical design
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => state.closeModal('stats')}
                  className="rounded-full border border-white/10 px-4 py-2 text-sm font-semibold"
                >
                  Close
                </button>
              </div>
              <StatisticsLab
                sessionStats={state.sessionStats}
                lifetimeStats={state.lifetimeStats}
                spinHistory={state.spinHistory}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};

export default App;
