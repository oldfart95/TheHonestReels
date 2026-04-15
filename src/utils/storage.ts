import type { LifetimeStats } from '../engine/types';
import { createEmptySessionStats } from '../engine/simulator';

const keys = {
  preferences: 'honest-reels-preferences',
  lifetimeStats: 'honest-reels-lifetime-stats',
  landed: 'honest-reels-landed',
};

export interface Preferences {
  truthMode: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  reducedMotionOverride: boolean;
}

export const defaultPreferences: Preferences = {
  truthMode: true,
  soundEnabled: true,
  musicEnabled: false,
  reducedMotionOverride: false,
};

export const createEmptyLifetimeStats = (): LifetimeStats => ({
  ...createEmptySessionStats(),
  sessionsStarted: 0,
});

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const storage = {
  keys,
  readPreferences: () => readJson(keys.preferences, defaultPreferences),
  writePreferences: (value: Preferences) =>
    window.localStorage.setItem(keys.preferences, JSON.stringify(value)),
  readLifetimeStats: () => readJson(keys.lifetimeStats, createEmptyLifetimeStats()),
  writeLifetimeStats: (value: LifetimeStats) =>
    window.localStorage.setItem(keys.lifetimeStats, JSON.stringify(value)),
  readLandingSeen: () => window.localStorage.getItem(keys.landed) === 'true',
  writeLandingSeen: () => window.localStorage.setItem(keys.landed, 'true'),
};
