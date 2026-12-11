/** Conductor scoring. One exported WEIGHTS object; units documented. Infeasible = Infinity. */
import { layout, quayToBlock } from "./layout";
import { berthBlocker, drvDuty, driverOf, healthyHomeCranes, truckPos, truckSpeed } from "./ops";
import type { Berth } from "./types";
import type { SimCrane, SimShip, SimTruck, World } from "./world";
import { manhattan } from "./layout";

export const WEIGHTS = {
  /** berth score (higher = better), unitless points */
  berth: { priority: 12, waitPerMin: 0.4, cranePerMissing: 9, yardPer100m: 3, lengthSlackPer10Pct: 1.2, draftSlackPerM: 1.5, deepBerthSaving: 6 },
  /** truck cost (lower = better), unit = seconds of equivalent delay */
  truck: { travel: 1, lowFuelBelowPct: 40, lowFuelPerPct: 1.2, healthPer01: 40, dutyPerHour: 3, firstSlotBonus: 60, prestageBonus: 30, hazmatSaver: 25 },
  /** yard slot cost (lower = better), unit = seconds */
  yard: { travel: 1, congestionAbove: 0.85, congestionMax: 400, railPer: 0.35, gatePer: 0.15, fillTie: 8 },
  fuelReservePct: 15,
} as const;

export interface BerthOption { berth: Berth; score: number; feasible: boolean; why?: string }

/** Mean metres from berth to the three nearest general yard blocks. */
export function yardProximity(berthId: string): number {
  const t = layout.travelBerthToBlock[berthId];
  const g = layout.yard.filter((y) => y.kind === "general").map((y) => t[y.id]).sort((a, b) => a - b);
  return (g[0] + g[1] + g[2]) / 3;
}
export const urgency = (w: World, s: SimShip) => WEIGHTS.berth.priority * (4 - s.priority) + WEIGHTS.berth.waitPerMin * ((w.t - (s.arrivedAt ?? w.t)) / 60);

export function berthScore(w: World, s: SimShip, b: Berth): BerthOption {
  const why = berthBlocker(w, s, b);
  if (why) return { berth: b, score: -Infinity, feasible: false, why };
  const W = WEIGHTS.berth;
  const cranes = healthyHomeCranes(w, b.id);
  const slack = (b.lengthM - s.lengthM) / b.lengthM;
  const dSlack = b.maxDraftM - s.draftM;
  let sc = urgency(w, s);
  sc -= W.cranePerMissing * (w.sc.cranes.perBerth - cranes);
  sc -= W.yardPer100m * (yardProximity(b.id) / 100);
  sc -= W.lengthSlackPer10Pct * (slack * 10);
  sc -= W.draftSlackPerM * dSlack;
  return { berth: b, score: Math.round(sc * 10) / 10, feasible: true };
}

export interface CostCtx { crane: SimCrane; slot: 1 | 2; needsHazmat: boolean; prestage: boolean }
/** Cost of sending truck (with its bound driver) to a crane slot. Infinity = infeasible. */
export function truckCost(w: World, tr: SimTruck, ctx: CostCtx): number {
  const d = driverOf(w, tr);
  if (!d || !d.onDuty) return Infinity;
  if (tr.fuelPct < WEIGHTS.fuelReservePct) return Infinity; // low fuel
  if (drvDuty(w, d) + 20 > w.sc.drivers.maxDutyMin) return Infinity; // duty hours
  if (ctx.needsHazmat && !(d.hazmat && tr.hazmatOk)) return Infinity; // hazmat endorsement
  const W = WEIGHTS.truck;
  const p = truckPos(w, tr);
  const travel = manhattan(p.x, p.y, ctx.crane.x, layout.lanes.quayY) / truckSpeed(w, tr);
  let c = W.travel * travel;
  if (tr.fuelPct < W.lowFuelBelowPct) c += W.lowFuelPerPct * (W.lowFuelBelowPct - tr.fuelPct);
  c += W.healthPer01 * (1 - tr.health);
  c += W.dutyPerHour * (drvDuty(w, d) / 60);
  if (!ctx.needsHazmat && d.hazmat && tr.hazmatOk) c += W.hazmatSaver; // keep endorsed pairs for IMDG
  if (ctx.slot === 1) c -= W.firstSlotBonus;
  if (ctx.prestage) c -= W.prestageBonus;
  return c;
}
/** Why a truck is infeasible (for decision option text). */
export function truckInfeasible(w: World, tr: SimTruck, needsHazmat: boolean): string | null {
  const d = driverOf(w, tr);
  if (!d || !d.onDuty) return "no driver on duty";
  if (tr.fuelPct < WEIGHTS.fuelReservePct) return `fuel ${Math.round(tr.fuelPct)}% below ${WEIGHTS.fuelReservePct}% reserve`;
  if (drvDuty(w, d) + 20 > w.sc.drivers.maxDutyMin) return `driver ${d.id} duty ${Math.round(drvDuty(w, d) / 60 * 10) / 10} h at limit`;
  if (needsHazmat && !(d.hazmat && tr.hazmatOk)) return "no hazmat endorsement";
  return null;
}

export const blockFill = (w: World, id: string) => w.blockMap[id].used / w.blockMap[id].capacity;
export interface YardOption { blockId: string; cost: number; feasible: boolean; why?: string }
export function yardCost(w: World, boxKind: "general" | "reefer" | "imdg", mode: "rail" | "road", craneX: number, blockId: string): YardOption {
  const b = w.blockMap[blockId];
  if (b.kind !== boxKind) return { blockId, cost: Infinity, feasible: false, why: `${b.kind} zone, box needs ${boxKind}` };
  if (b.used >= b.capacity) return { blockId, cost: Infinity, feasible: false, why: "block full" };
  const W = WEIGHTS.yard;
  const fill = b.used / b.capacity;
  let c = W.travel * (quayToBlock(craneX, blockId) / w.sc.trucks.speedMps);
  if (fill > W.congestionAbove) c += W.congestionMax * ((fill - W.congestionAbove) / (1 - W.congestionAbove));
  c += W.fillTie * fill;
  if (mode === "rail") c += W.railPer * (layout.travelBlockToRail[blockId] / w.sc.trucks.speedMps);
  else c += W.gatePer * (layout.travelBlockToGate[blockId] / w.sc.trucks.speedMps);
  return { blockId, cost: Math.round(c * 10) / 10, feasible: true };
}
