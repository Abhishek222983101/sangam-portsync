/** Public engine API. The UI (via the worker) and tools call only these. */
import { computeKpi, HEALTH_WEIGHTS } from "./kpi";
import { createWorld, defaultScenario, type SimContainer, type SimCrane, type SimDriver, type SimRake, type SimShip, type SimTruck, type World } from "./world";
import { runToEnd, runUntil as simRunUntil, stepOne, policyOf } from "./sim";
import { applyWhatIf } from "./inject";
import { forkCompare } from "./fork";
import { conductor } from "./policy/conductor";
import { truckPos } from "./ops";
import { normalise } from "./iso6346";
import { runProofSync as _runProofSync, headline } from "./proof";
import type { Alert, Berth, Container, ContainerState, Crane, Decision, Driver, Frame, KpiSummary, Policy, ProofResult, Rake, Ship, Snapshot, Truck, WhatIf, WhatIfResult, YardBlock } from "./types";

export * from "./types";
export { WEIGHTS } from "./score";
export { HEALTH_WEIGHTS, headline };
export { WHATIF_DEFAULTS, WHATIF_LABELS } from "./inject";
export { layout } from "./layout";
export { isValid as isValidContainerId, normalise as normaliseContainerId } from "./iso6346";

export interface Run {
  w: World;
  running: boolean;
  speed: number;
  /** pending what-ifs keyed by their replan decision id */
  pending: Record<string, WhatIf>;
}

export function createRun(seed: number, policy: Policy): Run {
  return { w: createWorld(seed, policy), running: false, speed: 60, pending: {} };
}
/** Advance by n events (default 1). */
export function step(run: Run, n = 1): void { for (let i = 0; i < n && stepOne(run.w); i++); }
export function runUntil(run: Run, t: number): void { simRunUntil(run.w, t); }
export function runToCompletion(run: Run): void { runToEnd(run.w); }
export const isDone = (run: Run) => run.w.done;
export function setPolicy(run: Run, policy: Policy): void { run.w.policy = policy; run.w.replanOn = true; policyOf(run.w).splitCranes(run.w); }

// ---- entity views (copies; the live world is never exposed)
const toShip = (s: SimShip): Ship => ({ id: s.id, name: s.name, eta: s.eta, arrivedAt: s.arrivedAt, berthId: s.berthId, berthStart: s.berthStart, departedAt: s.departedAt, lengthM: s.lengthM, draftM: s.draftM, priority: s.priority, movesTotal: s.movesTotal, movesDone: s.movesDone, state: s.state, waitMin: s.state === "anchorage" ? Math.round(((run0t(s) ?? 0)) * 10) / 10 : s.waitMin });
let _t = 0;
const run0t = (s: SimShip) => (s.arrivedAt === undefined ? 0 : (_t - s.arrivedAt) / 60);
const toCrane = (c: SimCrane, w: World): Crane & { truckId?: string; queue: number; targetBerth: string } => ({
  id: c.id, homeBerth: c.homeBerth, berthId: c.berthId, state: c.state, movesDone: c.movesDone, idleS: Math.round(c.idleS + (c.state === "idle" && c.counts ? w.t - c.stateSince : 0)),
  waitTruckS: Math.round(c.waitTruckS + (c.state === "waiting_truck" ? w.t - c.stateSince : 0)), workS: Math.round(c.workS + (c.state === "working" ? w.t - c.stateSince : 0)),
  faultUntil: c.faultUntil, x: c.x, truckId: c.truckId, queue: c.parked.length, targetBerth: c.targetBerth,
});
const toTruck = (t: SimTruck, w: World): Truck => {
  const p = truckPos(w, t);
  return { id: t.id, state: t.state, driverId: t.driverId, jobId: t.jobId, fuelPct: Math.round(t.fuelPct * 10) / 10, health: t.health, hazmatOk: t.hazmatOk, x: Math.round(p.x), y: Math.round(p.y), tx: t.tx, ty: t.ty, km: Math.round(t.km * 100) / 100, fuelL: Math.round(t.fuelL * 10) / 10, idleS: t.idleS, trips: t.trips };
};
const toDriver = (d: SimDriver, w: World): Driver => ({ id: d.id, name: d.name, shift: d.shift, onDuty: d.onDuty && !(d.offUntil !== undefined && d.offUntil > w.t), dutyMin: Math.round(d.dutyMin + (d.onDuty ? (w.t - d.dutyT) / 60 : 0)), trips: d.trips, hazmat: d.hazmat, truckId: d.truckId });
const toBox = (c: SimContainer): Container => ({ id: c.id, bl: c.bl, booking: c.booking, shipId: c.shipId, sizeFt: c.sizeFt, reefer: c.reefer, setpointC: c.setpointC, tempC: c.tempC, imdg: c.imdg, destination: c.destination, mode: c.mode, state: c.state, blockId: c.blockId, rakeId: c.rakeId, history: c.history.slice() });
const toRake = (r: SimRake): Rake => ({ id: r.id, destination: r.destination, departAt: r.departAt, cutoffAt: r.cutoffAt, capacity: r.capacity, loaded: r.loaded, state: r.state, atRisk: r.atRisk });

export const getKpi = (run: Run): KpiSummary => computeKpi(run.w);
export function getFrame(run: Run): Frame {
  const w = run.w; _t = w.t;
  return {
    t: w.t, policy: w.policy, seed: w.seed, running: run.running, speed: run.speed, done: w.done,
    ships: w.ships.map(toShip), berths: w.berths.map((b) => ({ ...b, craneIds: [...b.craneIds] })), cranes: w.cranes.map((c) => toCrane(c, w)),
    trucks: w.trucks.map((t) => { const p = truckPos(w, t); return { id: t.id, x: Math.round(p.x), y: Math.round(p.y), state: t.state, loaded: t.state === "to_yard" || t.state === "at_yard" }; }),
    yard: w.yard.map((y) => ({ ...y })), rakes: w.rakes.map(toRake), kpi: computeKpi(w), events: w.events,
  };
}
export const getDecisions = (run: Run): Decision[] => run.w.decisions.slice().reverse();
export const getAlerts = (run: Run): Alert[] => run.w.alerts.slice().reverse();
export const getShips = (run: Run): Ship[] => { _t = run.w.t; return run.w.ships.map(toShip); };
export const getBerths = (run: Run): Berth[] => run.w.berths.map((b) => ({ ...b, craneIds: [...b.craneIds] }));
export const getYard = (run: Run): YardBlock[] => run.w.yard.map((y) => ({ ...y }));
export const getRakes = (run: Run): Rake[] => run.w.rakes.map(toRake);
/** Fleet detail lookups: every field the Fleet / Drivers / Cranes tabs need. */
export function getFleet(run: Run): { trucks: Truck[]; drivers: Driver[]; cranes: ReturnType<typeof toCrane>[] } {
  const w = run.w;
  return { trucks: w.trucks.map((t) => toTruck(t, w)), drivers: w.drivers.map((d) => toDriver(d, w)), cranes: w.cranes.map((c) => toCrane(c, w)) };
}
/** All containers, optionally filtered by state / ship. History included. */
export function getContainers(run: Run, filter?: { state?: ContainerState; shipId?: string; limit?: number }): Container[] {
  let list = run.w.containers.filter((c) => c.state !== "on_ship" || c.history.length > 1 || filter?.state === "on_ship");
  if (filter?.state) list = list.filter((c) => c.state === filter.state);
  if (filter?.shipId) list = list.filter((c) => c.shipId === filter.shipId);
  return list.slice(0, filter?.limit ?? list.length).map(toBox);
}
export function containerCounts(run: Run): Record<ContainerState, number> {
  const out: Record<ContainerState, number> = { on_ship: 0, discharged: 0, in_yard: 0, on_rake: 0, gated_out: 0, loaded: 0 };
  for (const c of run.w.containers) out[c.state]++;
  return out;
}
/** Search by container id, B/L or booking (messy input accepted). */
export function searchContainers(run: Run, ref: string, max = 8): Container[] {
  const q = ref.replace(/[\s-]/g, "").toUpperCase();
  if (q.length < 3) return [];
  const id = normalise(ref);
  const out: SimContainer[] = [];
  for (const c of run.w.containers) {
    if (c.state === "on_ship" && c.history.length <= 1 && c.id !== id) { if (c.bl === q || c.booking === q) out.push(c); continue; }
    if (c.id === id || c.id.startsWith(q) || c.bl === q || c.booking === q) out.push(c);
    if (out.length >= max) break;
  }
  return out.slice(0, max).map(toBox);
}
export function getSnapshot(run: Run): Snapshot {
  const w = run.w;
  const sample: Container[] = [];
  for (const c of w.containers) { if (c.state === "in_yard" || c.state === "discharged" || c.state === "on_rake") { sample.push(toBox(c)); if (sample.length >= 40) break; } }
  _t = w.t;
  return {
    t: w.t, trucks: w.trucks.map((t) => toTruck(t, w)), drivers: w.drivers.map((d) => toDriver(d, w)), cranes: w.cranes.map((c) => toCrane(c, w)), ships: w.ships.map(toShip),
    berths: getBerths(run), yard: getYard(run), rakes: getRakes(run), decisions: getDecisions(run).slice(0, 200), alerts: getAlerts(run).slice(0, 100), containerCounts: containerCounts(run), containerSample: sample,
  };
}

// ---- what-if
export function injectWhatIf(run: Run, wi: WhatIf, horizonMin = 60): WhatIfResult {
  const res = forkCompare(run.w, wi, horizonMin);
  run.pending[res.decision.id] = res.whatIf;
  return res;
}
export const forkCompareRun = (run: Run, wi: WhatIf, horizonMin = 60) => forkCompare(run.w, wi, horizonMin);

/** Operator decision. Approving a replan applies the disruption to the live run and switches it onto the re-planned assignments. */
export function decide(run: Run, id: string, action: "approve" | "override", reason?: string): Decision | undefined {
  const w = run.w;
  const d = w.decisions.find((x) => x.id === id);
  if (!d || (d.status !== "pending" && d.status !== "auto")) return d;
  if (action === "override") { d.status = "overridden"; d.overrideReason = (reason ?? "").slice(0, 280); delete run.pending[id]; return d; }
  d.status = "approved";
  const wi = run.pending[id];
  if (d.kind === "replan" && wi) {
    const a = applyWhatIf(w, wi);
    w.policy = "conductor"; w.replanOn = true;
    conductor.onDisruption(w, a.wi);
    delete run.pending[id];
  }
  return d;
}

// ---- proof
export const runProofSync = (seeds: number, scenarioId?: string): ProofResult => _runProofSync(seeds, scenarioId);
export const runProof = _runProofSync;
export { defaultScenario };
