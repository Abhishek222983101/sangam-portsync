import type { KpiSummary } from "./types";
import type { World } from "./world";

/** Health score weights (exported for the tooltip). Each term is 0..1 where 1 is good; score = 100 x weighted sum. */
export const HEALTH_WEIGHTS = { turnaround: 0.25, craneIdle: 0.2, waiting: 0.2, yard: 0.15, rake: 0.1, trucks: 0.1 } as const;

const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const r1 = (n: number) => Math.round(n * 10) / 10;

export function computeKpi(w: World): KpiSummary {
  const t = Math.max(1, w.t);
  const departed = w.ships.filter((s) => s.state === "departed");
  const turnaroundMin = mean(departed.map((s) => ((s.departedAt ?? t) - (s.arrivedAt ?? s.eta)) / 60));
  const started = w.ships.filter((s) => s.allocatedAt !== undefined);
  const anchorageWaitMin = mean(started.map((s) => ((s.allocatedAt ?? t) - (s.arrivedAt ?? s.eta)) / 60));
  const nonMaint = w.berths.filter((b) => b.status !== "maintenance" && b.id !== "B6");
  let busy = 0;
  for (const b of nonMaint) busy += w.stats.berthBusyS[b.id] + (b.shipId ? t - (w.stats.berthSince[b.id] ?? t) : 0);
  const berthOccupancyPct = (100 * busy) / (nonMaint.length * t);
  let work = 0, wait = 0, idle = 0;
  for (const c of w.cranes) {
    const dt = t - c.stateSince;
    work += c.workS + (c.state === "working" ? dt : 0);
    wait += c.waitTruckS + (c.state === "waiting_truck" ? dt : 0);
    idle += c.idleS + (c.state === "idle" && c.counts ? dt : 0);
  }
  const craneIdlePct = work + wait + idle > 0 ? (100 * (wait + idle)) / (work + wait + idle) : 0;
  const avail = w.trucks.reduce((a, x) => a + x.availS, 0);
  const tIdle = w.trucks.reduce((a, x) => a + x.idleS, 0);
  const truckIdlePct = avail > 0 ? (100 * tIdle) / avail : 0;
  const yardFillPct = w.stats.yardSamples ? (100 * w.stats.yardFillSum) / w.stats.yardSamples : 0;
  const dep = w.rakes.filter((r) => r.state === "departed");
  const rakeOnTimePct = dep.length ? (100 * dep.filter((r) => r.loaded >= 0.8 * r.capacity).length) / dep.length : 100;
  const rakeFillPct = dep.length ? (100 * mean(dep.map((r) => r.loaded / r.capacity))) : 0;
  const fuelL = w.trucks.reduce((a, x) => a + x.fuelL, 0);
  const moves = w.ships.reduce((a, s) => a + s.movesDone, 0);
  const movesPerHour = moves / (t / 3600);
  const shipsWaiting = w.waiting.length;
  const H = HEALTH_WEIGHTS;
  const health = 100 * (
    H.turnaround * Math.max(0, 1 - turnaroundMin / 240) + H.craneIdle * (1 - craneIdlePct / 100) + H.waiting * Math.max(0, 1 - shipsWaiting / 8) +
    H.yard * Math.max(0, 1 - Math.max(0, yardFillPct - 50) / 50) + H.rake * rakeOnTimePct / 100 + H.trucks * (1 - truckIdlePct / 100));
  return {
    turnaroundMin: r1(turnaroundMin), anchorageWaitMin: r1(anchorageWaitMin), berthOccupancyPct: r1(berthOccupancyPct), craneIdlePct: r1(craneIdlePct),
    truckIdlePct: r1(truckIdlePct), yardFillPct: r1(yardFillPct), rakeOnTimePct: r1(rakeOnTimePct), rakeFillPct: r1(rakeFillPct), fuelL: r1(fuelL), co2Kg: r1(fuelL * 2.68),
    movesPerHour: r1(movesPerHour), shipsDone: departed.length, shipsWaiting, health: Math.round(Math.max(0, Math.min(100, health))),
  };
}
/** Unrounded KPI values for statistics (proof). */
export function computeKpiRaw(w: World): KpiSummary { return computeKpi(w); }
