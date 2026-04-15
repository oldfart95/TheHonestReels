import { create } from 'zustand';
import { machineConfig } from '../engine/config';
import { createSessionSeed } from '../engine/rng';
import {
  createEmptySessionStats,
  mergeSpinIntoStats,
  spinOnce,
  updateSessionStats,
} from '../engine/simulator';
import type { LifetimeStats, SpinResult } from '../engine/types';
import {
  createEmptyLifetimeStats,
  defaultPreferences,
  storage,
} from '../utils/storage';

type ModalKey = 'help' | 'settings' | 'paytable' | 'stats';
type PanelKey = 'paytable' | 'anatomy' | 'myth';

interface AppState {
  betLevel: number;
  sessionSeed: number;
  sessionStats: ReturnType<typeof createEmptySessionStats>;
  lifetimeStats: LifetimeStats;
  spinHistory: SpinResult[];
  lastSpin: SpinResult | null;
  autoplayActive: boolean;
  turboMode: boolean;
  truthMode: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  reducedMotionOverride: boolean;
  landingVisible: boolean;
  activePanel: PanelKey;
  modals: Record<ModalKey, boolean>;
  spinning: boolean;
  selectedSymbolId: keyof typeof machineConfig.symbols;
  initialize(): void;
  beginExperience(): void;
  setBetLevel(value: number): void;
  setTruthMode(value: boolean): void;
  setSoundEnabled(value: boolean): void;
  setMusicEnabled(value: boolean): void;
  setReducedMotionOverride(value: boolean): void;
  setSessionSeed(value: number): void;
  toggleTurbo(): void;
  setActivePanel(panel: PanelKey): void;
  setSelectedSymbol(value: keyof typeof machineConfig.symbols): void;
  openModal(modal: ModalKey): void;
  closeModal(modal: ModalKey): void;
  spin(): SpinResult;
  runBatch(count: number): void;
  resetSession(): void;
  setAutoplayActive(value: boolean): void;
}

const mergeLifetimeSpin = (previous: LifetimeStats, result: SpinResult): LifetimeStats => {
  const merged = mergeSpinIntoStats(previous, result);
  return {
    ...merged,
    sessionsStarted: previous.sessionsStarted,
  };
};

export const useAppStore = create<AppState>((set, get) => ({
  betLevel: machineConfig.betLevels[2],
  sessionSeed: createSessionSeed(),
  sessionStats: createEmptySessionStats(),
  lifetimeStats: createEmptyLifetimeStats(),
  spinHistory: [],
  lastSpin: null,
  autoplayActive: false,
  turboMode: false,
  truthMode: defaultPreferences.truthMode,
  soundEnabled: defaultPreferences.soundEnabled,
  musicEnabled: defaultPreferences.musicEnabled,
  reducedMotionOverride: defaultPreferences.reducedMotionOverride,
  landingVisible: true,
  activePanel: 'paytable',
  modals: { help: false, settings: false, paytable: false, stats: false },
  spinning: false,
  selectedSymbolId: 'wild',
  initialize() {
    const preferences = storage.readPreferences();
    set({
      truthMode: preferences.truthMode,
      soundEnabled: preferences.soundEnabled,
      musicEnabled: preferences.musicEnabled,
      reducedMotionOverride: preferences.reducedMotionOverride,
      lifetimeStats: storage.readLifetimeStats(),
      landingVisible: !storage.readLandingSeen(),
    });
  },
  beginExperience() {
    storage.writeLandingSeen();
    set({ landingVisible: false });
  },
  setBetLevel(value) {
    set({ betLevel: value });
  },
  setTruthMode(value) {
    storage.writePreferences({ ...storage.readPreferences(), truthMode: value });
    set({ truthMode: value });
  },
  setSoundEnabled(value) {
    storage.writePreferences({ ...storage.readPreferences(), soundEnabled: value });
    set({ soundEnabled: value });
  },
  setMusicEnabled(value) {
    storage.writePreferences({ ...storage.readPreferences(), musicEnabled: value });
    set({ musicEnabled: value });
  },
  setReducedMotionOverride(value) {
    storage.writePreferences({
      ...storage.readPreferences(),
      reducedMotionOverride: value,
    });
    set({ reducedMotionOverride: value });
  },
  setSessionSeed(value) {
    set({
      autoplayActive: false,
      sessionSeed: value,
      sessionStats: createEmptySessionStats(),
      spinHistory: [],
      lastSpin: null,
    });
  },
  toggleTurbo() {
    set((state) => ({ turboMode: !state.turboMode }));
  },
  setActivePanel(panel) {
    set({ activePanel: panel });
  },
  setSelectedSymbol(value) {
    set({ selectedSymbolId: value });
  },
  openModal(modal) {
    set((state) => ({ modals: { ...state.modals, [modal]: true } }));
  },
  closeModal(modal) {
    set((state) => ({ modals: { ...state.modals, [modal]: false } }));
  },
  spin() {
    const state = get();
    const seed = state.sessionSeed + state.sessionStats.totalSpins + 1;
    const result = spinOnce(
      seed,
      state.sessionStats.totalSpins + 1,
      state.betLevel,
      machineConfig,
      state.sessionStats,
    );
    const sessionStats = updateSessionStats(state.sessionStats, result);
    const lifetimeStats = mergeLifetimeSpin(state.lifetimeStats, result);
    storage.writeLifetimeStats(lifetimeStats);
    set({
      lastSpin: result,
      spinHistory: [...state.spinHistory, result].slice(-120000),
      sessionStats,
      sessionSeed: seed,
      lifetimeStats,
      selectedSymbolId: result.matchedSymbols[0] ?? state.selectedSymbolId,
    });
    return result;
  },
  runBatch(count) {
    let current = get();
    let lifetimeStats = current.lifetimeStats;
    const spinHistory = [...current.spinHistory];
    for (let index = 0; index < count; index += 1) {
      const seed = current.sessionSeed + current.sessionStats.totalSpins + 1;
      const result = spinOnce(
        seed,
        current.sessionStats.totalSpins + 1,
        current.betLevel,
        machineConfig,
        current.sessionStats,
      );
      current = {
        ...current,
        sessionSeed: seed,
        lastSpin: result,
        spinHistory,
        sessionStats: updateSessionStats(current.sessionStats, result),
        selectedSymbolId: result.matchedSymbols[0] ?? current.selectedSymbolId,
      };
      spinHistory.push(result);
      if (spinHistory.length > 120000) {
        spinHistory.splice(0, spinHistory.length - 120000);
      }
      lifetimeStats = mergeLifetimeSpin(lifetimeStats, result);
    }

    storage.writeLifetimeStats(lifetimeStats);
    set({
      sessionSeed: current.sessionSeed,
      lastSpin: current.lastSpin,
      spinHistory: current.spinHistory,
      sessionStats: current.sessionStats,
      selectedSymbolId: current.selectedSymbolId,
      lifetimeStats,
    });
  },
  resetSession() {
    set({
      autoplayActive: false,
      sessionSeed: createSessionSeed(),
      sessionStats: createEmptySessionStats(),
      spinHistory: [],
      lastSpin: null,
    });
  },
  setAutoplayActive(value) {
    set({ autoplayActive: value });
  },
}));
