export type SymbolId =
  | 'rose'
  | 'ivy'
  | 'orchid'
  | 'sunbird'
  | 'compass'
  | 'lantern'
  | 'wild'
  | 'scatter';

export type RarityTier = 'common' | 'uncommon' | 'rare' | 'legendary';

export interface SymbolDefinition {
  id: SymbolId;
  displayName: string;
  shortLabel: string;
  flourish: string;
  rarity: RarityTier;
  reelPresence: [boolean, boolean, boolean, boolean, boolean];
  appearanceRateEstimate: number;
  rtpContribution: number;
  payoutMultiplier: Partial<Record<3 | 4 | 5, number>>;
  description: string;
  accent: string;
}

export interface Payline {
  id: number;
  name: string;
  rows: [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2];
}

export interface MachineConfig {
  name: string;
  theme: string;
  reels: SymbolId[][];
  paylines: Payline[];
  symbols: Record<SymbolId, SymbolDefinition>;
  betLevels: number[];
  targetRtp: number;
  hitFrequency: number;
  bonusFrequency: number;
  volatility: 'Low' | 'Moderate' | 'High';
}

export interface LineWin {
  paylineId: number;
  symbolId: SymbolId;
  count: 3 | 4 | 5;
  payout: number;
  cells: Array<{ reel: number; row: number }>;
}

export interface TruthAnnotation {
  id: string;
  tone: 'insight' | 'warning' | 'celebration';
  title: string;
  body: string;
}

export interface SpinResult {
  seed: number;
  spinIndex: number;
  stops: number[];
  visibleGrid: SymbolId[][];
  lineWins: LineWin[];
  totalWin: number;
  totalBet: number;
  isWin: boolean;
  isBonus: boolean;
  isNearMiss: boolean;
  matchedSymbols: SymbolId[];
  annotations: TruthAnnotation[];
}

export interface SessionStats {
  totalSpins: number;
  totalWagered: number;
  totalReturned: number;
  netResult: number;
  sessionRtp: number;
  hitFrequency: number;
  bonusTriggerFrequency: number;
  largestWin: number;
  currentStreak: number;
  currentDrought: number;
  longestDrought: number;
  averagePayoutPerSpin: number;
  nearMissCount: number;
  longestLosingStreak: number;
  bestRun: number;
}

export interface LifetimeStats extends SessionStats {
  sessionsStarted: number;
}

export interface ChartPoint {
  spin: number;
  rtp: number;
  bankroll: number;
}

export interface ExpectationPoint {
  spin: number;
  actualReturn: number;
  theoreticalReturn: number;
}

export interface RareAppearancePoint {
  spin: number;
  rareSymbols: number;
  legendarySymbols: number;
}
