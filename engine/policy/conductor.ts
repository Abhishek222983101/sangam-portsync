/** CONDUCTOR: scored berths, shared crane pool with lending, Hungarian truck-driver matching, pre-staging, zone-aware yard, rake fill by destination. */
import { hungarian } from "../assign/hungarian";
import { berthDecision, craneDecision, dispatchDecision, truckDecision, yardDecision } from "../decisions";
import { layout } from "../layout";
import {
  activeCranes, alert, isFrozen, craneHasMove, berthBlocker, craneOutstanding, dispatchTruck, driverOf, eligibleTruck, moveTruck, shipAt, startBerthing, truckPos, healthyHomeCranes,
} from "../ops";
import { berthScore, truckCost, truckInfeasible, urgency, WEIGHTS, yardCost, type BerthOption, type YardOption } from "../score";
import { schedule, type SimContainer, type SimCrane, type SimShip, type SimTruck, type World } from "../world";
import type { PolicyImpl } from "./types";

const BORROW_ABOVE_MOVES_PER_CRANE = 6;

function allocate(w: World) {
  const queue = w.waiting.map((id) => w.shipMap[id]).filter((s) => !(s.holdUntil && s.holdUntil > w.t)).sort((a, b) => urgency(w, b) - urgency(w, a) || a.eta - b.eta);
  for (const s of queue) {
    const opts: BerthOption[] = w.berths.map((b) => berthScore(w, s, b));
    const feas = opts.filter((o) => o.feasible).sort((a, b) => b.score - a.score);
    if (!feas.length) continue;
    const chosen = feas[0];
    const fcfsBerth = w.berths.find((b) => berthBlocker(w, s, b) === null);
    const fcfs = fcfsBerth ? opts.find((o) => o.berth === fcfsBerth) : undefined;
    berthDecision(w, s, opts, chosen, fcfs);
    startBerthing(w, s, chosen.berth);
    alert(w, "info", "docking", `${s.name} cleared to dock at ${chosen.berth.id}`, s.id);
  }
}

function split(w: World) {
  for (const c of w.cranes) c.targetBerth = c.homeBerth;
  if (!w.replanOn) return; // carry-on mode (what-if "keep" branch)
  const taken = new Set<string>();
  const berths = w.berths.map((b, i) => ({ b, i, ship: shipAt(w, b.id) })).filter((x) => x.ship && x.ship.state === "working");
  berths.sort((a, b) => b.ship!.pool.length - a.ship!.pool.length);
  for (const { b, i, ship } of berths) {
    const healthy = healthyHomeCranes(w, b.id);
    const per = ship!.pool.length / Math.max(1, healthy);
    if (per <= BORROW_ABOVE_MOVES_PER_CRANE) continue;
    let lent = 0;
    for (const dir of [-1, 1]) {
      const nb = w.berths[i + dir];
      if (!nb || nb.status === "occupied" || nb.shipId) continue;
      // nearest crane to berth i first: from the higher berth take ascending ids, from the lower berth descending
      const ids = dir === 1 ? [...nb.craneIds] : [...nb.craneIds].reverse();
      for (const id of ids) {
        const c = w.craneMap[id];
        if (lent >= 2 || taken.has(id) || c.state === "fault") continue;
        if (c.targetBerth !== c.homeBerth) continue;
        taken.add(id);
        c.targetBerth = b.id; lent++;
        if (c.berthId !== b.id && !(c as SimCrane & { _lent?: boolean })._lent) {
          (c as SimCrane & { _lent?: boolean })._lent = true;
          craneDecision(w, c, b.id, ship!.pool.length, per, w.berths.filter((x) => x.shipId).map((x) => x.id).slice(0, 2));
        }
      }
    }
  }
  for (const c of w.cranes) if (c.targetBerth === c.homeBerth) (c as SimCrane & { _lent?: boolean })._lent = false;
}

interface Row { crane: SimCrane; slot: 1 | 2; needsHazmat: boolean; prestage: boolean }

function assign(w: World) {
  const out = craneOutstanding(w);
  const rows: Row[] = [];
  const lead = w.sc.timing.prestageLeadS;
  const add = (c: SimCrane, cap: number, needsHazmat: boolean, prestage: boolean) => {
    for (let k = out[c.id] ?? 0; k < cap; k++) rows.push({ crane: c, slot: (k === 0 ? 1 : 2) as 1 | 2, needsHazmat, prestage });
  };
  const list = activeCranes(w);
  if (isFrozen(w)) for (const c of w.cranes) { // frozen plan keeps sending trucks to a broken crane
    const s = shipAt(w, c.berthId);
    if (c.state === "fault" && s && s.state === "working" && craneHasMove(w, s, c)) list.push(c);
  }
  for (const c of list) {
    const s = shipAt(w, c.berthId)!;
    const onlyImdg = s.pool.length > 0 && s.pool.every((id) => !!w.boxMap[id].imdg);
    add(c, 2, onlyImdg, false);
  }
  for (const s of w.ships) {
    if (s.state !== "berthing" || s.allocatedAt === undefined) continue;
    if (s.allocatedAt + w.sc.timing.berthingS - w.t > lead) continue;
    for (const cid of w.berthMap[s.berthId!].craneIds) { const c = w.craneMap[cid]; if (c.state !== "fault" && c.targetBerth === c.berthId) add(c, 2, false, true); }
  }
  // proactive refuel for idle trucks under 25% (max 4 at the pump at once)
  let atPump = w.trucks.filter((t) => t.state === "refuel").length;
  for (const t of w.trucks) {
    if (atPump < 4 && eligibleTruck(w, t) && t.fuelPct < 25) { startRefuel(w, t); atPump++; }
  }
  const cols = w.trucks.filter((t) => eligibleTruck(w, t));
  if (!rows.length || !cols.length) return;
  const cost = rows.map((r) => cols.map((t) => truckCost(w, t, { crane: r.crane, slot: r.slot, needsHazmat: r.needsHazmat, prestage: r.prestage })));
  const res = hungarian(cost);
  let excluded = 0;
  for (const row of cost) for (const v of row) if (!Number.isFinite(v)) excluded++;
  let logged = false;
  const batchSize = rows.length;
  res.rowToCol.forEach((j, i) => {
    if (j < 0) return;
    const tr = cols[j]; const r = rows[i];
    dispatchTruck(w, tr, r.crane, 0);
    if (!logged && (w.t % 300 < w.sc.timing.batchS) && r.slot === 1) {
      logged = true;
      const cands = cols.slice(0, 40).map((t, jj) => ({ tr: t, cost: cost[i][jj], why: Number.isFinite(cost[i][jj]) ? undefined : truckInfeasible(w, t, r.needsHazmat) ?? undefined }));
      truckDecision(w, r.crane, r.slot, cands, tr, r.needsHazmat, batchSize, excluded);
    }
  });
}

export function startRefuel(w: World, t: SimTruck) {
  t.state = "refuel"; t.token++;
  schedule(w, w.t + w.sc.trucks.refuelS, "refuel_done", t.id, t.token);
}

export const conductor: PolicyImpl = {
  name: "conductor",
  reactive: false,
  allocateBerths: allocate,
  onBerthReady(w, ship) {
    if (!isFrozen(w)) return; // pooled moves, no quotas
    const berth = w.berthMap[ship.berthId!]; const n = berth.craneIds.length;
    berth.craneIds.forEach((cid, i) => { ship.quota[cid] = Math.floor(ship.pool.length / n) + (i < ship.pool.length % n ? 1 : 0); });
  },
  splitCranes: split,
  assignTrucks: assign,

  // Pick the first box this truck+driver may carry; reefers first (off power on the quay); IMDG only with a hazmat pair.
  pickContainer(w, ship, _c, tr) {
    const d = driverOf(w, tr);
    const hz = !!(d?.hazmat && tr.hazmatOk);
    let pick = -1;
    for (let i = 0; i < ship.pool.length; i++) {
      const b = w.boxMap[ship.pool[i]];
      if (b.imdg && !hz) continue;
      if (b.reefer) { pick = i; break; }
      if (pick < 0) pick = i;
    }
    if (pick < 0) return undefined;
    return { id: ship.pool[pick], swapS: 0 };
  },

  pickYardSlot(w, box, c) {
    const kind = box.imdg ? "imdg" : box.reefer ? "reefer" : "general";
    const opts: YardOption[] = w.yard.map((b) => yardCost(w, kind, box.mode, c.x, b.id));
    const feas = opts.filter((o) => o.feasible).sort((a, b) => a.cost - b.cost);
    let chosen = feas[0]?.blockId;
    if (!chosen) chosen = [...w.yard].filter((b) => b.used < b.capacity).sort((a, b) => a.used / a.capacity - b.used / b.capacity)[0]?.id ?? w.yard[0].id;
    const fifo = w.yard.find((b) => b.kind === kind && b.used < b.capacity)?.id ?? chosen;
    // log decisions for special boxes and for avoided congestion, at a sane rate
    if (box.imdg || (chosen !== fifo && w.blockMap[fifo].used / w.blockMap[fifo].capacity > WEIGHTS.yard.congestionAbove && w.stats.yardLogN++ % 12 === 0) || (box.reefer && w.stats.yardLogN++ % 25 === 0)) {
      yardDecision(w, box, opts, chosen, fifo);
    }
    return chosen;
  },

  // Fill by destination, nearest block to the siding first (FIFO inside the block).
  planDispatch(w, rake) {
    let best: SimContainer | undefined; let bd = Infinity;
    for (const blk of w.yard) {
      const d = layout.travelBlockToRail[blk.id];
      for (const id of w.yardBoxes[blk.id]) {
        const b = w.boxMap[id];
        if (b.mode !== "rail" || b.destination !== rake.destination) continue;
        const score = d * 1000 + (b.yardAt ?? 0) / 1000;
        if (score < bd) { bd = score; best = b; }
      }
    }
    if (best && rake.loaded === 0 && rake.boxes.length === 0) {
      const n = w.yard.reduce((a, blk) => a + w.yardBoxes[blk.id].filter((i) => w.boxMap[i].mode === "rail" && w.boxMap[i].destination === rake.destination).length, 0);
      dispatchDecision(w, rake, n);
    }
    return best?.id;
  },

  // Re-plan on disruption: re-split cranes, recall standby drivers, retry berths.
  onDisruption(w, wi) {
    w.replanOn = true; w.frozenUntil = 0;
    if (wi.kind === "ship_delay") releaseDelayedBerth(w, wi.target);
    if (wi.kind === "rake_delay") extendRakeCutoff(w, wi.target, (wi.durationMin ?? 40) * 60);
    allocate(w);
    split(w);
    if (wi.kind === "driver_shortage") recallStandby(w, wi.count ?? 6);
    assign(w);
  },
};

/** Call in drivers from the off-shift pool; they take over unpaired trucks after a 5 min recall. */
export function recallStandby(w: World, n: number) {
  const off = w.drivers.filter((d) => !d.onDuty && !d.truckId && !d.standby && d.dutyMin < 300).slice(0, n);
  for (const d of off) { d.standby = true; schedule(w, w.t + 300, "driver_back", d.id); }
  void truckPos; void moveTruck;
}
export type { SimShip };

/** Operator freezes the plan for the what-if "keep" branch: fixed equal crane quotas, no lending, no re-matching. */
export function freezeQuotas(w: World, untilT: number) {
  w.frozenUntil = untilT; w.replanOn = false;
  for (const s of w.ships) {
    if (s.state !== "working") continue;
    const ids = w.berthMap[s.berthId!].craneIds;
    ids.forEach((cid, i) => { s.quota[cid] = Math.floor(s.pool.length / ids.length) + (i < s.pool.length % ids.length ? 1 : 0); });
  }
}
/** A late ship should not keep a berth idle: hand the berth to waiting ships, re-queue the late ship for after its delay. */
function releaseDelayedBerth(w: World, target?: string) {
  const s = target ? w.shipMap[target] : undefined;
  if (!s || s.state !== "berthing" || s.readyAt === undefined || s.readyAt - w.t < 300 || !s.berthId) return;
  const b = w.berthMap[s.berthId];
  w.stats.berthBusyS[b.id] += w.t - (w.stats.berthSince[b.id] ?? w.t);
  b.status = "vacant"; b.shipId = undefined;
  s.state = "anchorage"; s.berthId = undefined; s.allocatedAt = undefined;
  s.holdUntil = s.readyAt - w.sc.timing.berthingS; s.readyAt = undefined;
  w.waiting.push(s.id);
  schedule(w, s.holdUntil, "retry_alloc");
}
/** Rake is late: keep loading until the new cut-off so it still leaves full. */
function extendRakeCutoff(w: World, target: string | undefined, durS: number) {
  const r = target ? w.rakeMap[target] : undefined;
  if (!r || r.state === "departed") return;
  const old = r.cutoffAt;
  r.cutoffAt += durS;
  if (r.state === "loading" && w.t >= old) schedule(w, w.t, "rake_load", r.id);
}
