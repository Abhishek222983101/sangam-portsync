import { z } from "zod";
import scenarioJson from "../data/scenarios/goes-rush.json";
import { layout, blockCentre } from "./layout";
import { createQueue, push, type EventQueue } from "./queue";
import { substream, nextU, int, uniform, lognormal, exponential, pick, chance, type RngState } from "./rng";
import { makeId } from "./iso6346";
import type { Alert, Berth, Container, Crane, Decision, Driver, Policy, Rake, Ship, Truck, YardBlock } from "./types";

const pair = z.tuple([z.number(), z.number()]);
export const ScenarioSchema = z.object({
  id: z.string(), name: z.string(), horizonS: z.number().positive(), hardCapS: z.number().positive(),
  ships: z.object({
    count: pair, surges: z.array(z.object({ atS: z.number(), widthS: z.number() })), surgeShare: z.number(),
    lastArrivalS: z.number(), moves: pair, length: pair, draft: pair, priorityWeights: z.tuple([z.number(), z.number(), z.number()]),
    reeferMax: z.number(), imdgMax: z.number(), windowS: z.number(),
  }),
  timing: z.object({ berthingS: z.number(), unberthingS: z.number(), craneMoveS: z.number(), craneMoveMps: z.number(), batchS: z.number(), prestageLeadS: z.number(), sampleS: z.number() }),
  cranes: z.object({ cycleMeanS: z.number(), cycleCv: z.number(), perBerth: z.number() }),
  trucks: z.object({
    count: z.number(), speedMps: z.number(), fuelPctRange: pair, healthRange: pair, tankL: z.number(), burnLPerKm: z.number(),
    idleLPerH: z.number(), refuelReservePct: z.number(), refuelS: z.number(), yardHandleS: z.number(), hazmatSwapS: z.number(), dutyHoursMax: z.number(),
  }),
  drivers: z.object({ count: z.number(), shifts: z.number(), shiftChangeS: z.number(), maxDutyMin: z.number(), hazmatShare: z.number(), startDutyMin: z.array(z.number()) }),
  yard: z.object({ congestionAbove: z.number(), reeferShare: z.number(), imdgShare: z.number() }),
  gate: z.object({ roadShare: z.number(), dwellMeanS: z.number(), dwellCv: z.number(), dwellMinS: z.number() }),
  rakes: z.object({ everyS: z.number(), firstDepartS: z.number(), capacity: z.number(), loadWindowS: z.number(), cutoffLeadS: z.number(), loadBaseS: z.number(), destinations: z.array(z.string()) }),
  roadDestinations: z.array(z.string()),
  owners: z.array(z.string()),
  shipNamePrefix: z.array(z.string()),
  shipNames: z.array(z.string()),
});
export type Scenario = z.infer<typeof ScenarioSchema>;
export const defaultScenario: Scenario = ScenarioSchema.parse(scenarioJson);

export interface Ev { k: string; a?: string; n?: number }

export interface SimShip extends Ship { pool: string[]; containerIds: string[]; quota: Record<string, number>; holdUntil?: number; allocatedAt?: number; reefers: number; imdg: number; delayMin: number; finishing?: boolean; readyAt?: number }
export interface SimCrane extends Crane { truckId?: string; parked: string[]; token: number; stateSince: number; counts: boolean; containerId?: string; targetBerth: string; slot: number }
export interface SimTruck extends Truck {
  craneId?: string; containerId?: string; fromX: number; fromY: number; t0: number; t1: number; token: number; availS: number; blockId?: string; swapPenalty?: number;
}
export interface SimDriver extends Driver { dutyT: number; offUntil?: number; standby?: boolean }
export interface SimContainer extends Container { cycleS: number; dwellS: number; dischargedAt?: number; yardAt?: number }
export interface SimRake extends Rake { loadStartAt: number; boxes: string[]; alertedRisk: boolean; destinationIdx: number }

export interface Audit { dispatches: number; lowFuel: number; dutyHours: number; hazmat: number; zone: number }
export interface World {
  seed: number; policy: Policy; sc: Scenario; t: number; events: number; eventCap: number; done: boolean; replanOn: boolean;
  q: EventQueue<Ev>; rng: Record<string, RngState>;
  ships: SimShip[]; berths: Berth[]; cranes: SimCrane[]; trucks: SimTruck[]; drivers: SimDriver[]; containers: SimContainer[]; yard: YardBlock[]; rakes: SimRake[];
  shipMap: Record<string, SimShip>; craneMap: Record<string, SimCrane>; truckMap: Record<string, SimTruck>; driverMap: Record<string, SimDriver>;
  boxMap: Record<string, SimContainer>; blockMap: Record<string, YardBlock>; berthMap: Record<string, Berth>; rakeMap: Record<string, SimRake>;
  /** container ids sitting in a yard block, per block, in yard-arrival order. */
  yardBoxes: Record<string, string[]>;
  waiting: string[]; // ship ids at anchorage, arrival order
  decisions: Decision[]; alerts: Alert[]; nextDecision: number; nextAlert: number;
  weatherUntil: number; frozenUntil: number; usedSerials: Record<number, true>; shipSeq: number; blBook: number;
  yardAlertLevel: Record<string, number>; yardIn: Record<string, number>;
  stats: { yardFillSum: number; yardSamples: number; berthBusyS: Record<string, number>; berthSince: Record<string, number>; gateOut: number; lastGateAlertT: number; fuelAlerted: Record<string, true>; driverAlerted: Record<string, true>; audit: Audit; yardLogN: number };
}

export const schedule = (w: World, t: number, k: string, a?: string, n?: number) => push(w.q, t, { k, a, n });
const ids = (p: string, n: number, w = 2) => p + String(n).padStart(w, "0");

const FIRST = ["Aarav", "Vihaan", "Rohan", "Imran", "Sanjay", "Deepak", "Manoj", "Rakesh", "Suresh", "Ajay", "Vijay", "Arun", "Kiran", "Anil", "Pradeep", "Ramesh", "Salim", "Nitin", "Sachin", "Yogesh", "Mahesh", "Santosh", "Ganesh", "Dinesh"];
const LAST = ["Patil", "Shaikh", "Yadav", "Singh", "Kumar", "Pawar", "More", "Jadhav", "Khan", "Gupta", "Naik", "Desai", "Sharma", "Mishra", "Thakur"];

export function makeShip(w: World, id: string, eta: number, rs: RngState, ridName: string): SimShip {
  const sc = w.sc;
  const st = w.rng[ridName];
  void rs;
  const moves = int(st, sc.ships.moves[0], sc.ships.moves[1]);
  const len = Math.round(uniform(st, sc.ships.length[0], sc.ships.length[1]));
  const draft = Math.round(uniform(st, sc.ships.draft[0], sc.ships.draft[1]) * 10) / 10;
  const r = nextU(st);
  const pw = sc.ships.priorityWeights;
  const priority = (r < pw[0] ? 1 : r < pw[0] + pw[1] ? 2 : 3) as 1 | 2 | 3;
  const name = `${pick(st, sc.shipNamePrefix)} ${sc.shipNames[(w.shipSeq * 7) % sc.shipNames.length]}${w.shipSeq >= sc.shipNames.length ? " " + (1 + Math.floor(w.shipSeq / sc.shipNames.length)) : ""}`;
  w.shipSeq++;
  const reefers = int(st, 0, sc.ships.reeferMax);
  const imdg = int(st, 0, sc.ships.imdgMax);
  const ship: SimShip = {
    id, name, eta, lengthM: len, draftM: draft, priority, movesTotal: moves, movesDone: 0, state: "approach",
    pool: [], containerIds: [], quota: {}, reefers, imdg, delayMin: 0,
  };
  // containers (common random numbers: cycle time and dwell are fixed per box)
  const cs = w.rng.containers;
  const groupSize = () => int(cs, 1, 6);
  let left = 0;
  let bl = "", bk = "";
  const imdgIdx = new Set<number>(), reefIdx = new Set<number>();
  while (imdgIdx.size < Math.min(imdg, moves)) imdgIdx.add(int(cs, 0, moves - 1));
  while (reefIdx.size < Math.min(reefers, moves - imdgIdx.size)) { const k = int(cs, 0, moves - 1); if (!imdgIdx.has(k)) reefIdx.add(k); }
  for (let i = 0; i < moves; i++) {
    if (left === 0) { left = groupSize(); w.blBook++; bl = "MAA" + String(2600000 + w.blBook * 37 + int(cs, 0, 30)).padStart(7, "0"); bk = "BKG" + String(40000000 + w.blBook * 91 + int(cs, 0, 80)); }
    left--;
    let serial: number;
    do { serial = int(cs, 100000, 999999); } while (w.usedSerials[serial]);
    w.usedSerials[serial] = true;
    const owner = pick(cs, sc.owners);
    const reefer = reefIdx.has(i);
    const isImdg = imdgIdx.has(i);
    const rail = !reefer && !isImdg && chance(cs, sc.gate.roadShare) === false;
    const setpoint = reefer ? pick(cs, [-18, -2, 2, 4, 5]) : undefined;
    const c: SimContainer = {
      id: makeId(owner.slice(0, 3), serial), bl, booking: bk, shipId: id, sizeFt: chance(cs, 0.35) ? 20 : 40, reefer,
      setpointC: setpoint, tempC: setpoint, imdg: isImdg ? pick(cs, ["3", "6.1", "8", "9", "2.1"]) : undefined,
      destination: rail ? pick(cs, sc.rakes.destinations) : pick(cs, sc.roadDestinations), mode: rail ? "rail" : "road",
      state: "on_ship", history: [{ t: eta, event: `Expected on ${name}` }],
      cycleS: Math.max(10, lognormal(cs, sc.cranes.cycleMeanS, sc.cranes.cycleCv)),
      dwellS: Math.max(sc.gate.dwellMinS, lognormal(cs, sc.gate.dwellMeanS, sc.gate.dwellCv)),
    };
    w.containers.push(c);
    w.boxMap[c.id] = c;
    ship.containerIds.push(c.id);
    ship.pool.push(c.id);
  }
  w.ships.push(ship);
  w.shipMap[id] = ship;
  return ship;
}

export function createWorld(seed: number, policy: Policy, sc: Scenario = defaultScenario): World {
  const names = ["arrivals", "ships", "containers", "trucks", "drivers", "surge", "faults"];
  const rng: Record<string, RngState> = {};
  for (const n of names) rng[n] = substream(seed, n);
  const w: World = {
    seed, policy, sc, t: 0, events: 0, eventCap: 3_000_000, done: false, replanOn: true,
    q: createQueue<Ev>(), rng,
    ships: [], berths: [], cranes: [], trucks: [], drivers: [], containers: [], yard: [], rakes: [],
    shipMap: {}, craneMap: {}, truckMap: {}, driverMap: {}, boxMap: {}, blockMap: {}, berthMap: {}, rakeMap: {},
    yardBoxes: {}, waiting: [], decisions: [], alerts: [], nextDecision: 1, nextAlert: 1,
    weatherUntil: 0, frozenUntil: 0, usedSerials: {}, shipSeq: 0, blBook: 0, yardAlertLevel: {}, yardIn: {},
    stats: { yardFillSum: 0, yardSamples: 0, berthBusyS: {}, berthSince: {}, gateOut: 0, lastGateAlertT: -1e9, fuelAlerted: {}, driverAlerted: {}, audit: { dispatches: 0, lowFuel: 0, dutyHours: 0, hazmat: 0, zone: 0 }, yardLogN: 0 },
  };
  // berths + cranes
  for (const lb of layout.berths) {
    const b: Berth = { id: lb.id, lengthM: lb.lengthM, maxDraftM: lb.maxDraftM, status: lb.status, craneIds: [], x: lb.x };
    w.berths.push(b); w.berthMap[b.id] = b; w.stats.berthBusyS[b.id] = 0;
  }
  for (const lc of layout.cranes) {
    const c: SimCrane = {
      id: lc.id, homeBerth: lc.homeBerth, berthId: lc.homeBerth, state: "idle", movesDone: 0, idleS: 0, waitTruckS: 0, workS: 0, x: lc.x,
      parked: [], token: 0, stateSince: 0, counts: false, targetBerth: lc.homeBerth, slot: lc.x - w.berthMap[lc.homeBerth].x,
    };
    w.cranes.push(c); w.craneMap[c.id] = c; w.berthMap[lc.homeBerth].craneIds.push(c.id);
  }
  for (const yb of layout.yard) {
    const b: YardBlock = { ...yb, used: 0 };
    w.yard.push(b); w.blockMap[b.id] = b; w.yardBoxes[b.id] = [];
  }
  // drivers
  const dr = w.rng.drivers;
  const perShift = Math.floor(sc.drivers.count / sc.drivers.shifts);
  for (let i = 0; i < sc.drivers.count; i++) {
    const shift = Math.min(sc.drivers.shifts - 1, Math.floor(i / perShift)) as 0 | 1 | 2;
    const onDuty = shift < 2; // shifts 0 and 1 on duty at t=0; shift 2 arrives at the change
    const d: SimDriver = {
      id: ids("D-", i + 1, 3), name: `${pick(dr, FIRST)} ${pick(dr, LAST)}`, shift, onDuty, dutyMin: sc.drivers.startDutyMin[shift] ?? 0,
      trips: 0, hazmat: chance(dr, sc.drivers.hazmatShare), dutyT: 0,
    };
    w.drivers.push(d); w.driverMap[d.id] = d;
  }
  // trucks
  const tr = w.rng.trucks;
  for (let i = 0; i < sc.trucks.count; i++) {
    const blk = w.yard[int(tr, 0, 5)];
    const c = blockCentre(blk.id);
    const truck: SimTruck = {
      id: ids("T-", i + 1, 3), state: "idle", fuelPct: Math.round(uniform(tr, sc.trucks.fuelPctRange[0], sc.trucks.fuelPctRange[1]) * 10) / 10,
      health: Math.round(uniform(tr, sc.trucks.healthRange[0], sc.trucks.healthRange[1]) * 100) / 100, hazmatOk: chance(tr, 0.85),
      x: c.x + int(tr, -60, 60), y: layout.lanes.rows[Math.min(2, int(tr, 0, 2))], km: 0, fuelL: 0, idleS: 0, trips: 0,
      fromX: 0, fromY: 0, t0: 0, t1: 0, token: 0, availS: 0,
    };
    truck.fromX = truck.x; truck.fromY = truck.y;
    w.trucks.push(truck); w.truckMap[truck.id] = truck;
  }
  // pair on-duty drivers with trucks
  let ti = 0;
  for (const d of w.drivers) if (d.onDuty && ti < w.trucks.length) { d.truckId = w.trucks[ti].id; w.trucks[ti].driverId = d.id; ti++; }
  // ship arrivals: N uniform order statistics with a surge mixture (Poisson given N)
  const ar = w.rng.arrivals;
  const n = int(ar, sc.ships.count[0], sc.ships.count[1]);
  const etas: number[] = [];
  for (let i = 0; i < n; i++) {
    let t: number;
    if (chance(ar, sc.ships.surgeShare)) { const s = pick(ar, sc.ships.surges); t = s.atS + uniform(ar, 0, s.widthS); }
    else t = uniform(ar, 0, sc.ships.lastArrivalS);
    etas.push(Math.min(sc.ships.lastArrivalS, Math.round(t)));
  }
  etas.sort((a, b) => a - b);
  etas.forEach((eta, i) => {
    const ship = makeShip(w, ids("S", i + 1), eta, ar, "ships");
    ship.eta = eta;
    schedule(w, eta, "arrive", ship.id, eta);
  });
  // rakes
  let rk = 0;
  for (let dep = sc.rakes.firstDepartS; dep <= sc.horizonS; dep += sc.rakes.everyS) {
    const r: SimRake = {
      id: ids("R-", ++rk), destination: sc.rakes.destinations[(rk - 1) % sc.rakes.destinations.length], departAt: dep, cutoffAt: dep - sc.rakes.cutoffLeadS,
      capacity: sc.rakes.capacity, loaded: 0, state: "scheduled", atRisk: false, loadStartAt: dep - sc.rakes.loadWindowS, boxes: [], alertedRisk: false,
      destinationIdx: (rk - 1) % sc.rakes.destinations.length,
    };
    w.rakes.push(r); w.rakeMap[r.id] = r;
    schedule(w, Math.max(0, r.loadStartAt), "rake_load_start", r.id);
    schedule(w, r.departAt, "rake_depart", r.id);
    schedule(w, Math.max(0, r.cutoffAt - 900), "rake_check", r.id);
  }
  schedule(w, sc.timing.batchS, "tick");
  schedule(w, sc.timing.sampleS, "sample");
  schedule(w, sc.drivers.shiftChangeS, "shift_change");
  return w;
}

/** Adds a ship at runtime (what-if "surge"). Uses the named substream "surge". */
export function addSurgeShip(w: World, eta: number): SimShip {
  const id = ids("S", w.ships.length + 1);
  const ship = makeShip(w, id, eta, w.rng.surge, "surge");
  ship.eta = eta;
  schedule(w, eta, "arrive", id, eta);
  return ship;
}
export const driverNames = { FIRST, LAST };
export { exponential };
