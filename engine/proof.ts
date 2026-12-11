/** Paired-seed proof: N seeds x 2 policies, paired differences, mean / std / 95% t-interval. */
import { computeKpi } from "./kpi";
import { createWorld, defaultScenario } from "./world";
import { runToEnd } from "./sim";
import type { KpiSummary, ProofKpi, ProofResult, Stat } from "./types";

const T975: Record<number, number> = {
  1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262, 10: 2.228, 11: 2.201, 12: 2.179, 13: 2.16, 14: 2.145, 15: 2.131,
  16: 2.12, 17: 2.11, 18: 2.101, 19: 2.093, 20: 2.086, 21: 2.08, 22: 2.074, 23: 2.069, 24: 2.064, 25: 2.06, 26: 2.056, 27: 2.052, 28: 2.048, 29: 2.045, 30: 2.042,
  40: 2.021, 60: 2.0, 120: 1.98,
};
export function tCrit(df: number): number {
  if (df <= 0) return NaN;
  if (T975[df]) return T975[df];
  if (df > 120) return 1.96;
  const ks = Object.keys(T975).map(Number).sort((a, b) => a - b);
  let lo = ks[0], hi = ks[ks.length - 1];
  for (const k of ks) { if (k <= df) lo = k; if (k >= df) { hi = k; break; } }
  return T975[lo] + ((T975[hi] - T975[lo]) * (df - lo)) / Math.max(1, hi - lo);
}
export function stat(xs: number[]): Stat {
  const n = xs.length;
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  const std = n > 1 ? Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : 0;
  const h = n > 1 ? (tCrit(n - 1) * std) / Math.sqrt(n) : 0;
  return { mean, std, ci95: [mean - h, mean + h] };
}

export const PROOF_KPIS: { key: keyof KpiSummary; label: string; unit: string; better: "lower" | "higher" }[] = [
  { key: "turnaroundMin", label: "Ship turnaround", unit: "min", better: "lower" },
  { key: "anchorageWaitMin", label: "Anchorage wait", unit: "min", better: "lower" },
  { key: "craneIdlePct", label: "Crane idle", unit: "%", better: "lower" },
  { key: "truckIdlePct", label: "Truck idle", unit: "%", better: "lower" },
  { key: "berthOccupancyPct", label: "Berth occupancy", unit: "%", better: "higher" },
  { key: "yardFillPct", label: "Yard fill (mean)", unit: "%", better: "lower" },
  { key: "rakeOnTimePct", label: "Rakes on time", unit: "%", better: "higher" },
  { key: "rakeFillPct", label: "Rake fill", unit: "%", better: "higher" },
  { key: "fuelL", label: "Fuel burned", unit: "L", better: "lower" },
  { key: "co2Kg", label: "CO2", unit: "kg", better: "lower" },
  { key: "movesPerHour", label: "Moves per hour", unit: "moves/h", better: "higher" },
  { key: "health", label: "Port health score", unit: "pts", better: "higher" },
];

export function summarise(base: KpiSummary[], cond: KpiSummary[], scenarioId = defaultScenario.id): ProofResult {
  const kpis: ProofKpi[] = PROOF_KPIS.map((k) => {
    const b = base.map((x) => x[k.key] as number);
    const c = cond.map((x) => x[k.key] as number);
    return { ...k, baseline: stat(b), conductor: stat(c), diff: stat(c.map((v, i) => v - b[i])) };
  });
  return { scenarioId, seeds: base.length, kpis };
}

export function runSeedPair(seed: number): { baseline: KpiSummary; conductor: KpiSummary } {
  const a = createWorld(seed, "baseline"); runToEnd(a);
  const b = createWorld(seed, "conductor"); runToEnd(b);
  return { baseline: computeKpi(a), conductor: computeKpi(b) };
}

export function runProofSync(seeds: number, scenarioId = defaultScenario.id, onProgress?: (done: number, total: number) => void, cancelled?: () => boolean): ProofResult {
  const base: KpiSummary[] = [], cond: KpiSummary[] = [];
  for (let s = 1; s <= seeds; s++) {
    if (cancelled?.()) break;
    const r = runSeedPair(s); base.push(r.baseline); cond.push(r.conductor);
    if (s % 5 === 0 || s === seeds) onProgress?.(s, seeds);
  }
  return summarise(base, cond, scenarioId);
}
export const headline = (r: ProofResult): string => {
  const k = (key: string) => r.kpis.find((x) => x.key === key)!;
  const t = k("turnaroundMin"), c = k("craneIdlePct");
  const pct = (x: ProofKpi) => Math.round((-100 * x.diff.mean) / x.baseline.mean);
  const f = (n: number) => n.toFixed(1);
  return `Over ${r.seeds} seeds, mean ship turnaround ${f(t.baseline.mean)} -> ${f(t.conductor.mean)} min (${f(t.diff.mean)} min, 95% CI ${f(t.diff.ci95[0])} to ${f(t.diff.ci95[1])}, ${pct(t)}% lower); crane idle ${f(c.baseline.mean)}% -> ${f(c.conductor.mean)}% (${f(c.diff.mean)} pts, 95% CI ${f(c.diff.ci95[0])} to ${f(c.diff.ci95[1])}).`;
};
