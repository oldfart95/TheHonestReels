export interface SeededRng {
  next(): number;
  nextInt(maxExclusive: number): number;
  getSeed(): number;
}

const MOD = 2147483647;
const MUL = 48271;

export const normalizeSeed = (seed: number) => {
  const normalized = Math.abs(Math.floor(seed)) % MOD;
  return normalized === 0 ? 1 : normalized;
};

export const createSeededRng = (initialSeed: number): SeededRng => {
  let seed = normalizeSeed(initialSeed);

  return {
    next() {
      seed = (seed * MUL) % MOD;
      return seed / MOD;
    },
    nextInt(maxExclusive: number) {
      return Math.floor(this.next() * maxExclusive);
    },
    getSeed() {
      return seed;
    },
  };
};

export const createSessionSeed = () => Date.now() % MOD;
