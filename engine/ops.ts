/** Shared mechanics used by the simulator and both policies. No policy decisions live here. */
import { layout, manhattan, blockCentre } from "./layout";
import type { SimCrane, SimDriver, SimShip, SimTruck, World } from "./world";
import { schedule } from "./world";
import type { Alert, Berth } from "./types";

/** What-if "keep the plan": the Conductor is frozen (fixed crane quotas, no lending, no re-matching away from broken resources). */
export const isFrozen = (w: World) => w.policy === "conductor" && w.frozenUntil > w.t;

export function alert(w: World, level: Alert["level"], kind: Alert["kind"], text: string, entityId?: string) {
  if (w.alerts.length > 600) w.alerts.shift();
  w.alerts.push({ id: "A-" + String(w.nextAlert++).padStart(4, "0"), t: w.t, level, kind, text, entityId });
}

export const quayY = () => layout.lanes.quayY;
export function truckPos(w: World, tr: SimTruck, t = w.t): { x: number; y: number } {
  if (tr.tx === undefined || tr.ty === undefined) return { x: tr.fromX, y: tr.fromY };
  if (t >= tr.t1 || tr.t1 <= tr.t0) return { x: tr.tx, y: tr.ty };
  const f = Math.max(0, (t - tr.t0) / (tr.t1 - tr.t0));
  return { x: tr.fromX + (tr.tx - tr.fromX) * f, y: tr.fromY + (tr.ty - tr.fromY) * f };
}
export const truckSpeed = (w: World, tr: SimTruck) => w.sc.trucks.speedMps * (0.7 + 0.3 * tr.health);
export function burn(w: World, tr: SimTruck, litres: number) {
  tr.fuelL += litres;
  tr.fuelPct = Math.max(0, tr.fuelPct - (litres / w.sc.trucks.tankL) * 100);
}
export function travelS(w: World, tr: SimTruck, x: number, y: number): number {
  const p = truckPos(w, tr);
  return manhattan(p.x, p.y, x, y) / truckSpeed(w, tr);
}
/** Start moving a truck to (x,y). Returns the arrival time (+extra). */
export function moveTruck(w: World, tr: SimTruck, x: number, y: number, extraS = 0): number {
  const p = truckPos(w, tr);
  const d = manhattan(p.x, p.y, x, y);
  tr.fromX = p.x; tr.fromY = p.y; tr.tx = x; tr.ty = y;
  tr.t0 = w.t; tr.t1 = w.t + d / truckSpeed(w, tr);
  tr.km += d / 1000;
  burn(w, tr, (d / 1000) * w.sc.trucks.burnLPerKm);
  return tr.t1 + extraS;
}
export function setTruckState(tr: SimTruck, s: SimTruck["state"]) { tr.state = s; }

export const drvDuty = (w: World, d: SimDriver) => d.dutyMin + (d.onDuty ? (w.t - d.dutyT) / 60 : 0);
export function syncDuty(w: World) {
  for (const d of w.drivers) { d.dutyMin = drvDuty(w, d); d.dutyT = w.t; }
}
export const driverOf = (w: World, tr: SimTruck) => (tr.driverId ? w.driverMap[tr.driverId] : undefined);
export function eligibleTruck(w: World, tr: SimTruck): boolean {
  if (tr.state !== "idle") return false;
  const d = driverOf(w, tr);
  return !!d && d.onDuty && !(d.offUntil !== undefined && d.offUntil > w.t);
}

export function craneCounts(w: World, c: SimCrane): boolean {
  const b = w.berthMap[c.berthId];
  const s = b?.shipId ? w.shipMap[b.shipId] : undefined;
  return !!s && s.state === "working" && s.pool.length > 0 && w.weatherUntil <= w.t;
}
function accrue(w: World, c: SimCrane) {
  const dt = w.t - c.stateSince;
  if (dt <= 0) return;
  if (c.state === "working") c.workS += dt;
  else if (c.state === "waiting_truck") c.waitTruckS += dt;
  else if (c.state === "idle" && c.counts) c.idleS += dt;
  c.stateSince = w.t;
}
export function setCraneState(w: World, c: SimCrane, s: SimCrane["state"]) {
  accrue(w, c);
  c.state = s;
  c.counts = craneCounts(w, c);
}
/** Close the open interval without changing state (call when "counts" may have flipped). */
export function settleCrane(w: World, c: SimCrane) { accrue(w, c); c.counts = craneCounts(w, c); }

export const shipAt = (w: World, berthId: string): SimShip | undefined => { const b = w.berthMap[berthId]; return b?.shipId ? w.shipMap[b.shipId] : undefined; };
export const healthyHomeCranes = (w: World, berthId: string) => w.berthMap[berthId].craneIds.filter((id) => w.craneMap[id].state !== "fault").length;

/** Why a ship cannot take a berth right now, or null. Hard rules for both policies. */
export function berthBlocker(w: World, s: SimShip, b: Berth): string | null {
  if (b.status === "maintenance") return "under maintenance";
  if (b.status === "occupied" || b.shipId) return "occupied";
  if (s.draftM > b.maxDraftM) return `draft ${s.draftM} m > ${b.maxDraftM} m limit`;
  if (s.lengthM > b.lengthM) return `length ${s.lengthM} m > ${b.lengthM} m berth`;
  return null;
}

export function startBerthing(w: World, ship: SimShip, berth: Berth) {
  berth.status = "occupied"; berth.shipId = ship.id;
  ship.berthId = berth.id; ship.state = "berthing"; ship.allocatedAt = w.t;
  ship.waitMin = Math.round(((w.t - (ship.arrivedAt ?? w.t)) / 60) * 10) / 10;
  w.waiting = w.waiting.filter((id) => id !== ship.id);
  w.stats.berthSince[berth.id] = w.t;
  ship.readyAt = w.t + w.sc.timing.berthingS;
  schedule(w, ship.readyAt, "berth_ready", ship.id, ship.readyAt);
}

export function craneOutstanding(w: World): Record<string, number> {
  const out: Record<string, number> = {};
  for (const tr of w.trucks) {
    if (tr.craneId && (tr.state === "to_crane" || tr.state === "prestaged" || tr.state === "at_crane")) out[tr.craneId] = (out[tr.craneId] ?? 0) + 1;
  }
  return out;
}
/** A crane can start another move (policy-aware quota in baseline). */
export function craneHasMove(w: World, ship: SimShip, c: SimCrane): boolean {
  if (ship.pool.length === 0) return false;
  if (w.policy === "baseline" || isFrozen(w)) return (ship.quota[c.id] ?? 0) > 0;
  return true;
}
export function activeCranes(w: World): SimCrane[] {
  const out: SimCrane[] = [];
  for (const c of w.cranes) {
    if (c.state === "fault" || c.targetBerth !== c.berthId || c.state === "moving") continue;
    const s = shipAt(w, c.berthId);
    if (s && s.state === "working" && craneHasMove(w, s, c) && w.weatherUntil <= w.t) out.push(c);
  }
  return out;
}

export function dispatchTruck(w: World, tr: SimTruck, c: SimCrane, extraS = 0) {
  const a = w.stats.audit; a.dispatches++;
  if (tr.fuelPct < w.sc.trucks.refuelReservePct && extraS === 0) a.lowFuel++;
  const dd = driverOf(w, tr);
  if (dd && drvDuty(w, dd) > w.sc.drivers.maxDutyMin) a.dutyHours++;
  tr.state = "to_crane"; tr.craneId = c.id; tr.token++;
  const arrive = moveTruck(w, tr, c.x, quayY(), extraS);
  schedule(w, arrive, "truck_at_crane", tr.id, tr.token);
}
export function releaseTrucks(w: World, c: SimCrane, includeHead = false) {
  for (const tr of w.trucks) {
    if (tr.craneId !== c.id) continue;
    if (tr.state === "to_crane" || tr.state === "prestaged" || (includeHead && tr.state === "at_crane")) {
      const p = truckPos(w, tr);
      tr.token++; tr.fromX = p.x; tr.fromY = p.y; tr.tx = p.x; tr.ty = p.y; tr.t0 = tr.t1 = w.t;
      tr.state = "idle"; tr.craneId = undefined;
    }
  }
  c.parked = [];
  if (includeHead) c.truckId = undefined;
}
export { blockCentre };
