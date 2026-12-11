/** Discrete-event simulator. Policy hooks: allocateBerths, splitCranes, assignTrucks, pickYardSlot, pickContainer, planDispatch, onDisruption. */
import { baseline } from "./policy/baseline";
import { conductor, startRefuel } from "./policy/conductor";
import type { PolicyImpl } from "./policy/types";
import {
  alert, isFrozen, craneCounts, craneHasMove, dispatchTruck, driverOf, drvDuty, eligibleTruck, moveTruck, quayY, releaseTrucks, setCraneState, settleCrane, shipAt, syncDuty, truckPos, burn,
} from "./ops";
import { blockCentre, layout } from "./layout";
import { pop, peek } from "./queue";
import { schedule, type Ev, type SimCrane, type SimTruck, type World } from "./world";

export const policyOf = (w: World): PolicyImpl => (w.policy === "baseline" ? baseline : conductor);

const hist = (w: World, id: string, event: string) => w.boxMap[id].history.push({ t: Math.round(w.t), event });

// ---------------------------------------------------------------- cranes
/** Cranes share one rail: berth index must stay non-decreasing in crane order (no crossing). */
function canMoveTo(w: World, c: SimCrane): boolean {
  const idx = (cc: SimCrane) => w.berths.findIndex((b) => b.id === (cc.state === "moving" ? cc.targetBerth : cc.berthId));
  const j = w.berths.findIndex((b) => b.id === c.targetBerth);
  const i = w.cranes.indexOf(c);
  const prev = w.cranes[i - 1], next = w.cranes[i + 1];
  return (!prev || idx(prev) <= j) && (!next || idx(next) >= j);
}
export function craneTry(w: World, c: SimCrane) {
  if (c.state === "fault" || c.state === "working" || c.state === "moving" || c.containerId) return;
  if (w.weatherUntil > w.t) { setCraneState(w, c, "idle"); return; }
  if (c.targetBerth !== c.berthId) {
    if (!canMoveTo(w, c)) { setCraneState(w, c, "idle"); return; } // keep crane order on the rail; retried on the next tick
    releaseTrucks(w, c, true);
    setCraneState(w, c, "moving"); c.token++;
    const dist = Math.abs(c.x - (w.berthMap[c.targetBerth].x + c.slot));
    schedule(w, w.t + w.sc.timing.craneMoveS + dist / w.sc.timing.craneMoveMps, "crane_moved", c.id, c.token);
    return;
  }
  const ship = shipAt(w, c.berthId);
  if (!ship || ship.state !== "working" || !craneHasMove(w, ship, c)) {
    setCraneState(w, c, "idle");
    if (!ship || ship.pool.length === 0) releaseTrucks(w, c, true);
    return;
  }
  if (!c.truckId && c.parked.length) { c.truckId = c.parked.shift(); w.truckMap[c.truckId!].state = "at_crane"; }
  if (!c.truckId) {
    setCraneState(w, c, "waiting_truck");
    if (policyOf(w).reactive) policyOf(w).assignTrucks(w);
    return;
  }
  const tr = w.truckMap[c.truckId];
  const pick = policyOf(w).pickContainer(w, ship, c, tr);
  if (!pick) { // truck cannot carry anything left (hazmat); send it away, wait for a suitable pair
    c.truckId = undefined; tr.state = "idle"; tr.craneId = undefined;
    const q = c.parked.shift(); if (q) { c.truckId = q; w.truckMap[q].state = "at_crane"; }
    setCraneState(w, c, "waiting_truck");
    return;
  }
  { const bx = w.boxMap[pick.id]; const dd = driverOf(w, tr); if (bx.imdg && !(dd?.hazmat && tr.hazmatOk)) w.stats.audit.hazmat++; }
  ship.pool.splice(ship.pool.indexOf(pick.id), 1);
  if (w.policy === "baseline" || isFrozen(w)) ship.quota[c.id] = (ship.quota[c.id] ?? 1) - 1;
  const box = w.boxMap[pick.id];
  c.containerId = box.id; tr.state = "at_crane";
  if (ship.pool.length === 0) for (const cc of w.cranes) if (cc.berthId === c.berthId) settleCrane(w, cc);
  if (pick.swapS > 0) {
    setCraneState(w, c, "waiting_truck"); c.token++;
    schedule(w, w.t + pick.swapS, "crane_go", c.id, c.token);
    alert(w, "warn", "driver", `Driver swap for IMDG box ${box.id} at ${c.id}`, c.id);
    return;
  }
  startCycle(w, c);
}
function startCycle(w: World, c: SimCrane) {
  const box = w.boxMap[c.containerId!];
  setCraneState(w, c, "working"); c.token++;
  schedule(w, w.t + box.cycleS, "crane_done", c.id, c.token);
  if (policyOf(w).reactive) policyOf(w).assignTrucks(w); // crane calls the next truck as it lifts
}

function craneDone(w: World, c: SimCrane) {
  const ship = shipAt(w, c.berthId)!;
  const box = w.boxMap[c.containerId!];
  const tr = w.truckMap[c.truckId!];
  c.containerId = undefined; c.truckId = undefined; c.movesDone++; ship.movesDone++;
  box.state = "discharged"; box.dischargedAt = w.t; hist(w, box.id, `Discharged by ${c.id} from ${ship.name}`);
  tr.containerId = box.id; tr.state = "to_yard"; tr.craneId = undefined; tr.jobId = box.id;
  const blockId = policyOf(w).pickYardSlot(w, box, c);
  box.blockId = blockId; w.blockMap[blockId].used++;
  { const k = w.blockMap[blockId].kind; if ((box.reefer && k !== "reefer") || (box.imdg && k !== "imdg")) w.stats.audit.zone++; }
  const bc = blockCentre(blockId);
  const arrive = moveTruck(w, tr, bc.x, bc.y);
  schedule(w, arrive, "truck_at_yard", tr.id, tr.token);
  // next truck in line moves under the crane
  const nxt = c.parked.shift();
  if (nxt) { c.truckId = nxt; w.truckMap[nxt].state = "at_crane"; }
  if (ship.movesDone === ship.movesTotal && !ship.finishing) {
    ship.finishing = true;
    schedule(w, w.t + w.sc.timing.unberthingS, "ship_depart", ship.id);
    for (const cc of w.cranes) if (cc.berthId === c.berthId) settleCrane(w, cc);
  }
  setCraneState(w, c, "idle");
  craneTry(w, c);
  if (ship.finishing) for (const cc of w.cranes) if (cc.berthId === c.berthId) { craneTry(w, cc); releaseTrucks(w, cc, cc.state !== "working"); }
  else for (const cc of w.cranes) if (cc.berthId === c.berthId && cc.state === "idle") craneTry(w, cc);
  if (policyOf(w).reactive) policyOf(w).assignTrucks(w);
}

export function faultCrane(w: World, c: SimCrane, durS: number) {
  if (c.state === "fault") { return; }
  const ship = shipAt(w, c.berthId);
  if (c.state === "working" && c.containerId && ship) { // abort the lift, box goes back on the pool
    ship.pool.unshift(c.containerId); if (w.policy === "baseline" || isFrozen(w)) ship.quota[c.id] = (ship.quota[c.id] ?? 0) + 1;
    hist(w, c.containerId, `Lift aborted: ${c.id} fault`);
  }
  if (c.truckId) { const tr = w.truckMap[c.truckId]; if (c.state !== "working") { /* keep */ } void tr; }
  c.containerId = undefined;
  releaseTrucks(w, c, true);
  setCraneState(w, c, "fault"); c.token++;
  c.faultUntil = w.t + durS;
  schedule(w, w.t + durS, "fault_end", c.id, c.token);
  alert(w, "risk", "crane", `${c.id} fault, back in ${Math.round(durS / 60)} min`, c.id);
}

// ---------------------------------------------------------------- trucks / yard
function truckFree(w: World, tr: SimTruck) {
  tr.state = "idle"; tr.jobId = undefined; tr.containerId = undefined; tr.craneId = undefined;
  const d = driverOf(w, tr);
  const mustLeave = d && (!d.onDuty || (d.offUntil !== undefined && d.offUntil > w.t));
  if (mustLeave) { d!.truckId = undefined; tr.driverId = undefined; }
  if (tr.fuelPct < w.sc.trucks.refuelReservePct) { startRefuel(w, tr); if (!w.stats.fuelAlerted[tr.id]) { w.stats.fuelAlerted[tr.id] = true; alert(w, "warn", "fuel", `${tr.id} below ${w.sc.trucks.refuelReservePct}% fuel, refuelling`, tr.id); } }
  pairDrivers(w);
}
export function pairDrivers(w: World) {
  const freeD = w.drivers.filter((d) => d.onDuty && !d.truckId && !(d.offUntil !== undefined && d.offUntil > w.t));
  if (!freeD.length) return;
  const freeT = w.trucks.filter((t) => !t.driverId && (t.state === "idle" || t.state === "refuel"));
  for (const d of freeD) { const t = freeT.shift(); if (!t) break; d.truckId = t.id; t.driverId = d.id; }
}

// ---------------------------------------------------------------- handlers
function handle(w: World, ev: Ev) {
  const P = policyOf(w);
  switch (ev.k) {
    case "arrive": {
      const s = w.shipMap[ev.a!];
      if (s.eta !== ev.n || s.state !== "approach") return;
      s.state = "anchorage"; s.arrivedAt = w.t; w.waiting.push(s.id);
      if (s.holdUntil && s.holdUntil > w.t) schedule(w, s.holdUntil, "retry_alloc");
      P.allocateBerths(w);
      return;
    }
    case "retry_alloc": P.allocateBerths(w); return;
    case "berth_ready": {
      const s = w.shipMap[ev.a!];
      if (s.state !== "berthing" || s.readyAt !== ev.n) return;
      s.state = "working"; s.berthStart = w.t;
      for (const id of s.containerIds) { const b = w.boxMap[id]; hist(w, id, `${s.name} berthed at ${s.berthId}`); void b; }
      P.onBerthReady(w, s);
      P.splitCranes(w);
      for (const c of w.cranes) { settleCrane(w, c); }
      for (const c of w.cranes) if (c.berthId === s.berthId) craneTry(w, c);
      if (P.reactive) P.assignTrucks(w);
      return;
    }
    case "ship_depart": {
      const s = w.shipMap[ev.a!];
      s.state = "departed"; s.departedAt = w.t;
      const b = w.berthMap[s.berthId!];
      w.stats.berthBusyS[b.id] += w.t - (w.stats.berthSince[b.id] ?? w.t);
      b.status = "vacant"; b.shipId = undefined;
      for (const c of w.cranes) if (c.berthId === b.id) { settleCrane(w, c); setCraneState(w, c, c.state === "fault" ? "fault" : "idle"); }
      P.allocateBerths(w); P.splitCranes(w);
      for (const c of w.cranes) craneTry(w, c);
      return;
    }
    case "crane_done": {
      const c = w.craneMap[ev.a!];
      if (c.token !== ev.n || c.state !== "working") return;
      craneDone(w, c); return;
    }
    case "crane_go": {
      const c = w.craneMap[ev.a!];
      if (c.token !== ev.n || c.state !== "waiting_truck" || !c.containerId) return;
      startCycle(w, c); return;
    }
    case "crane_moved": {
      const c = w.craneMap[ev.a!];
      if (c.token !== ev.n || c.state !== "moving") return;
      c.berthId = c.targetBerth; c.x = w.berthMap[c.berthId].x + c.slot;
      setCraneState(w, c, "idle"); craneTry(w, c); return;
    }
    case "fault_end": {
      const c = w.craneMap[ev.a!];
      if (c.token !== ev.n || c.state !== "fault") return;
      c.faultUntil = undefined; setCraneState(w, c, "idle");
      alert(w, "info", "crane", `${c.id} back in service`, c.id);
      P.splitCranes(w); craneTry(w, c); return;
    }
    case "truck_at_crane": {
      const tr = w.truckMap[ev.a!];
      if (tr.token !== ev.n || tr.state !== "to_crane") return;
      const c = w.craneMap[tr.craneId!];
      const ship = shipAt(w, c.berthId);
      const live = c.state !== "fault" && c.state !== "moving" && c.targetBerth === c.berthId && ship && (ship.state === "working" || ship.state === "berthing") && (ship.pool.length > 0 || ship.state === "berthing");
      if (!live) { tr.state = "idle"; tr.craneId = undefined; return; }
      if (ship!.state === "working" && !c.truckId) { c.truckId = tr.id; tr.state = "at_crane"; }
      else { c.parked.push(tr.id); tr.state = "prestaged"; }
      if (ship!.state === "working" && (c.state === "waiting_truck" || c.state === "idle")) craneTry(w, c);
      return;
    }
    case "truck_at_yard": {
      const tr = w.truckMap[ev.a!];
      if (tr.token !== ev.n || tr.state !== "to_yard") return;
      tr.state = "at_yard";
      const box = w.boxMap[tr.containerId!];
      const blk = w.blockMap[box.blockId!];
      const fill = blk.used / blk.capacity;
      const over = Math.max(0, fill - w.sc.yard.congestionAbove);
      const handle = w.sc.trucks.yardHandleS * (1 + over / (1 - w.sc.yard.congestionAbove)) + (box.reefer ? 20 : 0);
      schedule(w, w.t + handle, "yard_done", tr.id, tr.token);
      return;
    }
    case "yard_done": {
      const tr = w.truckMap[ev.a!];
      if (tr.token !== ev.n || tr.state !== "at_yard") return;
      const box = w.boxMap[tr.containerId!];
      box.state = "in_yard"; box.yardAt = w.t;
      if (box.reefer && box.setpointC !== undefined) box.tempC = Math.round((box.setpointC + Math.min(5, (w.t - (box.dischargedAt ?? w.t)) / 600)) * 10) / 10;
      w.yardBoxes[box.blockId!].push(box.id);
      hist(w, box.id, `Stacked in ${box.blockId}`);
      tr.trips++; const d = driverOf(w, tr); if (d) d.trips++;
      if (box.mode === "road") schedule(w, w.t + box.dwellS, "gate_out", box.id);
      yardAlerts(w, box.blockId!);
      truckFree(w, tr);
      if (P.reactive) P.assignTrucks(w);
      return;
    }
    case "refuel_done": {
      const tr = w.truckMap[ev.a!];
      if (tr.token !== ev.n || tr.state !== "refuel") return;
      tr.fuelPct = 100; tr.state = "idle"; delete w.stats.fuelAlerted[tr.id];
      if (P.reactive) P.assignTrucks(w);
      return;
    }
    case "gate_out": {
      const box = w.boxMap[ev.a!];
      if (box.state !== "in_yard") return;
      leaveYard(w, box.id); box.state = "gated_out"; hist(w, box.id, "Gated out by road to " + box.destination);
      w.stats.gateOut++; return;
    }
    case "rake_load_start": {
      const r = w.rakeMap[ev.a!];
      if (r.state !== "scheduled") return;
      r.state = "loading"; schedule(w, w.t, "rake_load", r.id); return;
    }
    case "rake_load": {
      const r = w.rakeMap[ev.a!];
      if (r.state !== "loading" || w.t >= r.cutoffAt || r.loaded >= r.capacity) return;
      const id = P.planDispatch(w, r);
      if (!id) { schedule(w, w.t + 20, "rake_load", r.id); return; }
      const box = w.boxMap[id];
      leaveYard(w, id); box.state = "on_rake"; box.rakeId = r.id; r.loaded++; r.boxes.push(id);
      hist(w, id, `Loaded on rake ${r.id} to ${r.destination}`);
      const dt = w.sc.rakes.loadBaseS + layout.travelBlockToRail[box.blockId!] / 40;
      schedule(w, w.t + dt, "rake_load", r.id); return;
    }
    case "rake_check": {
      const r = w.rakeMap[ev.a!];
      if (r.state === "departed" || r.alertedRisk) return;
      let avail = 0;
      for (const blk of w.yard) for (const id of w.yardBoxes[blk.id]) { const b = w.boxMap[id]; if (b.mode === "rail" && b.destination === r.destination) avail++; }
      const proj = Math.min(r.capacity, r.loaded + avail);
      if (proj < 0.8 * r.capacity) { r.atRisk = true; r.alertedRisk = true; alert(w, "risk", "rake", `Rake ${r.id} to ${r.destination} at risk: ${proj}/${r.capacity} TEU projected by cut-off`, r.id); }
      return;
    }
    case "rake_depart": {
      const r = w.rakeMap[ev.a!]; if (w.t + 1e-6 < r.departAt || r.state === "departed") return; r.state = "departed";
      r.atRisk = r.loaded < 0.8 * r.capacity;
      return;
    }
    case "tick": {
      P.splitCranes(w);
      for (const c of w.cranes) if (c.state === "idle" || c.state === "waiting_truck") craneTry(w, c);
      P.assignTrucks(w);
      for (const s of w.ships) if (s.state === "anchorage" && !s.delayMin && (w.t - (s.arrivedAt ?? w.t)) > w.sc.ships.windowS / 2) { s.delayMin = 1; alert(w, "warn", "window", `${s.name} waiting ${Math.round((w.t - (s.arrivedAt ?? w.t)) / 60)} min at anchorage`, s.id); }
      schedule(w, w.t + w.sc.timing.batchS, "tick"); return;
    }
    case "sample": {
      syncDuty(w);
      const dt = w.sc.timing.sampleS;
      for (const tr of w.trucks) {
        if (!tr.driverId) continue;
        tr.availS += dt;
        if (tr.state === "idle" || tr.state === "prestaged") tr.idleS += dt;
        if (tr.state !== "refuel" && tr.state !== "to_crane" && tr.state !== "to_yard" && tr.state !== "to_gate") { const L = (w.sc.trucks.idleLPerH * dt) / 3600; burn(w, tr, L); }
      }
      let fill = 0, cap = 0;
      for (const b of w.yard) { fill += b.used; cap += b.capacity; }
      w.stats.yardFillSum += fill / cap; w.stats.yardSamples++;
      for (const d of w.drivers) if (d.onDuty && d.dutyMin > w.sc.drivers.maxDutyMin - 30 && !w.stats.driverAlerted[d.id]) { w.stats.driverAlerted[d.id] = true; alert(w, "warn", "driver", `${d.id} near the ${w.sc.drivers.maxDutyMin / 60} h duty limit`, d.id); }
      if (w.stats.gateOut >= 12 && w.t - w.stats.lastGateAlertT > 600) { w.stats.lastGateAlertT = w.t; alert(w, "info", "gate", `${w.stats.gateOut} boxes gated out; gate lanes busy`, undefined); }
      w.stats.gateOut = w.stats.gateOut >= 12 ? 0 : w.stats.gateOut;
      schedule(w, w.t + dt, "sample"); return;
    }
    case "shift_change": {
      for (const d of w.drivers) {
        d.dutyMin = drvDuty(w, d); d.dutyT = w.t;
        if (d.shift === 0) d.onDuty = false;
        if (d.shift === 2) { d.onDuty = true; d.dutyMin = 0; }
      }
      for (const tr of w.trucks) {
        const d = driverOf(w, tr);
        if (d && !d.onDuty && tr.state === "idle") { d.truckId = undefined; tr.driverId = undefined; }
      }
      pairDrivers(w);
      alert(w, "info", "driver", "Shift change: shift 0 off, shift 2 on", undefined);
      if (P.reactive) P.assignTrucks(w);
      return;
    }
    case "driver_back": {
      const d = w.driverMap[ev.a!];
      if (!d.standby) return;
      d.standby = false; d.onDuty = true; d.dutyT = w.t;
      // take a truck whose driver is out
      const t = w.trucks.find((x) => !x.driverId && (x.state === "idle")) ?? w.trucks.find((x) => x.state === "idle" && x.driverId && (w.driverMap[x.driverId].offUntil ?? 0) > w.t);
      if (t) { if (t.driverId) { w.driverMap[t.driverId].truckId = undefined; } t.driverId = d.id; d.truckId = t.id; }
      return;
    }
    case "driver_return": {
      const d = w.driverMap[ev.a!];
      d.offUntil = undefined; pairDrivers(w); return;
    }
    case "weather_end": {
      for (const c of w.cranes) { settleCrane(w, c); if (c.state === "idle") craneTry(w, c); }
      return;
    }
  }
}

function leaveYard(w: World, id: string) {
  const box = w.boxMap[id];
  const arr = w.yardBoxes[box.blockId!];
  const i = arr.indexOf(id);
  if (i >= 0) arr.splice(i, 1);
  w.blockMap[box.blockId!].used--;
}
function yardAlerts(w: World, blockId: string) {
  const b = w.blockMap[blockId];
  const f = b.used / b.capacity;
  const lvl = f >= 0.9 ? 90 : f >= 0.85 ? 85 : f >= 0.8 ? 80 : 0;
  const prev = w.yardAlertLevel[blockId] ?? 0;
  if (lvl > prev) alert(w, lvl >= 90 ? "risk" : "warn", "yard", `${blockId} at ${Math.round(f * 100)}% (${lvl}% threshold)`, blockId);
  if (f < 0.75) w.yardAlertLevel[blockId] = 0; else if (lvl > prev) w.yardAlertLevel[blockId] = lvl;
}

// ---------------------------------------------------------------- run loop
export function isDone(w: World): boolean {
  if (w.t < w.sc.horizonS) return false;
  for (const s of w.ships) if (s.state !== "departed") return false;
  for (const tr of w.trucks) if (tr.containerId) return false;
  return true;
}

export function stepOne(w: World): boolean {
  const top = peek(w.q);
  if (!top || w.done) return false;
  const it = pop(w.q)!;
  w.t = it.t; w.events++;
  handle(w, it.ev);
  if (w.events >= w.eventCap || w.t > w.sc.hardCapS || isDone(w)) w.done = true;
  return true;
}
export function runUntil(w: World, tEnd: number): void {
  while (!w.done) {
    const top = peek(w.q);
    if (!top || top.t > tEnd) break;
    stepOne(w);
  }
  if (!w.done && w.t < tEnd) w.t = tEnd;
}
export function runToEnd(w: World): void {
  while (stepOne(w));
}
export { dispatchTruck, eligibleTruck, craneCounts, quayY };
