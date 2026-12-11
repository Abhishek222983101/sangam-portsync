/** BASELINE: the manual way. Every rule says what a busy planner does by hand with radio and a whiteboard. */
import { berthBlocker, activeCranes, craneOutstanding, dispatchTruck, driverOf, eligibleTruck, startBerthing, truckPos, alert } from "../ops";
import { manhattan } from "../layout";
import type { PolicyImpl } from "./types";
import type { SimContainer, World } from "../world";

/** First yard box (oldest in yard) for a rake destination. */
function oldestMatching(w: World, dest: string): string | undefined {
  let best: SimContainer | undefined;
  for (const blk of w.yard) for (const id of w.yardBoxes[blk.id]) {
    const b = w.boxMap[id];
    if (b.mode === "rail" && b.destination === dest && (!best || (b.yardAt ?? 0) < (best.yardAt ?? 0))) best = b;
  }
  return best?.id;
}

export const baseline: PolicyImpl = {
  name: "baseline",
  reactive: true,

  // Planner works the anchorage list top to bottom: first ship in, first berth (B1, B2, ...) that is free and fits.
  allocateBerths(w) {
    for (const id of [...w.waiting]) {
      const s = w.shipMap[id];
      if (s.holdUntil && s.holdUntil > w.t) continue;
      const b = w.berths.find((x) => berthBlocker(w, s, x) === null);
      if (b) startBerthing(w, s, b);
    }
  },

  // Foreman writes each home crane's share of the ship's lifts on the plan: equal split, no re-balancing later.
  onBerthReady(w, ship) {
    const berth = w.berthMap[ship.berthId!];
    const n = berth.craneIds.length;
    berth.craneIds.forEach((cid, i) => { ship.quota[cid] = Math.floor(ship.pool.length / n) + (i < ship.pool.length % n ? 1 : 0); });
  },

  // Cranes stay on their own berth. No lending.
  splitCranes(w) { for (const c of w.cranes) c.targetBerth = c.homeBerth; },

  // Crane calls on the radio; the dispatcher sends the nearest free truck and whoever is free at the desk.
  assignTrucks(w) {
    const out = craneOutstanding(w);
    const cranes = activeCranes(w).sort((a, b) => a.stateSince - b.stateSince);
    const free = w.trucks.filter((t) => eligibleTruck(w, t));
    for (const c of cranes) {
      const want = 2 - (out[c.id] ?? 0);
      for (let k = 0; k < want && free.length; k++) {
        let bi = -1, bd = Infinity;
        free.forEach((t, i) => { const p = truckPos(w, t); const d = manhattan(p.x, p.y, c.x, 215); if (d < bd) { bd = d; bi = i; } });
        const tr = free.splice(bi, 1)[0];
        let extra = 0;
        if (tr.fuelPct < w.sc.trucks.refuelReservePct) { // nobody checks fuel at dispatch; the driver detours to the pump
          extra = w.sc.trucks.refuelS; tr.fuelL += 0; tr.fuelPct = 100;
          alert(w, "warn", "fuel", `${tr.id} sent to ${c.id} on low fuel, detoured to refuel`, tr.id);
        }
        dispatchTruck(w, tr, c, extra);
      }
    }
  },

  // Next box on the stack plan, whoever's truck it is; a hazmat box on a non-endorsed driver means a driver swap.
  pickContainer(w, ship, _c, tr) {
    const id = ship.pool[0];
    const box = w.boxMap[id];
    const d = driverOf(w, tr);
    const ok = !box.imdg || (d?.hazmat && tr.hazmatOk);
    return { id, swapS: ok ? 0 : w.sc.trucks.hazmatSwapS };
  },

  // Yard supervisor says "first block with space" (reefers to the reefer rows, IMDG to the IMDG row).
  pickYardSlot(w, box) {
    const kind = box.imdg ? "imdg" : box.reefer ? "reefer" : "general";
    const blk = w.yard.find((b) => b.kind === kind && b.used < b.capacity) ?? w.yard.find((b) => b.used < b.capacity) ?? w.yard[0];
    return blk.id;
  },

  // Rake gets boxes for its destination in the order they reached the yard.
  planDispatch(w, rake) { return oldestMatching(w, rake.destination); },

  // Carry on: nothing is re-planned after a disruption.
  onDisruption() { /* carry on */ },
};
