/** Seeded PRNG (mulberry32) with named substreams. Pure, no Math.random. State is plain data so worlds can be structuredClone'd. */
export interface RngState { s: number }

export function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function nextU(st: RngState): number {
  st.s = (st.s + 0x6d2b79f5) >>> 0;
  let t = st.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const uniform = (st: RngState, a = 0, b = 1) => a + (b - a) * nextU(st);
export const int = (st: RngState, a: number, b: number) => a + Math.floor(nextU(st) * (b - a + 1));
export const exponential = (st: RngState, mean: number) => -mean * Math.log(1 - nextU(st));
export function normal(st: RngState, mean = 0, sd = 1): number {
  const u1 = Math.max(1e-12, nextU(st));
  const u2 = nextU(st);
  return mean + sd * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}
/** Lognormal parameterised by its own mean and coefficient of variation. */
export function lognormal(st: RngState, mean: number, cv: number): number {
  const s2 = Math.log(1 + cv * cv);
  const mu = Math.log(mean) - s2 / 2;
  return Math.exp(normal(st, mu, Math.sqrt(s2)));
}
export const pick = <T>(st: RngState, arr: readonly T[]): T => arr[Math.floor(nextU(st) * arr.length)];
export const chance = (st: RngState, p: number) => nextU(st) < p;

/** Independent substream derived from (seed, name). */
export function substream(seed: number, name: string): RngState {
  const s = (hashString(name) ^ Math.imul(seed >>> 0, 0x9e3779b1)) >>> 0;
  const st = { s };
  nextU(st); nextU(st);
  return st;
}

/** Convenience OO wrapper (tests, tools). */
export class Rng {
  st: RngState;
  constructor(seed: number) { this.st = { s: seed >>> 0 }; }
  next() { return nextU(this.st); }
  uniform(a = 0, b = 1) { return uniform(this.st, a, b); }
  int(a: number, b: number) { return int(this.st, a, b); }
  normal(m = 0, sd = 1) { return normal(this.st, m, sd); }
  lognormal(m: number, cv: number) { return lognormal(this.st, m, cv); }
  exponential(m: number) { return exponential(this.st, m); }
  pick<T>(arr: readonly T[]) { return pick(this.st, arr); }
  substream(seedBase: number, name: string) { return new Rng(substream(seedBase, name).s); }
}
export const mulberry32 = (seed: number) => { const r = new Rng(seed); return () => r.next(); };
