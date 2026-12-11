/** What-if injections. applyWhatIf mutates the given world (use on a fork or when the operator approves). */
import { addSurgeShip, schedule, type World } from "./world";
import { faultCrane } from "./sim";
import { alert, releaseTrucks, setCraneState } from "./ops";
import { int, pick } from "./rng";
import type { WhatIf } from "./types";

export const WHATIF_DEFAULTS: Record<WhatIf["kind"], { durationMin: number; count: number }> = {
  crane_fault: { durationMin: 45, count: 1 }, ship_delay: { durationMin: 60, count: 1 }, weather_stop: { durationMin: 20, count: 1 },
  rake_delay: { durationMin: 40, count: 1 }, driver_shortage: { durationMin: 60, count: 10 }, surge: { durationMin: 10, count: 4 },
};
export const WHATIF_LABELS: Record<WhatIf["kind"], string> = {
  crane_fault: "Crane breaks down", ship_delay: "Ship arrives late", weather_stop: "Weather stop", rake_delay: "Rake delayed", driver_shortage: "Driver shortage", surge: "Surge of ships",
};

/** Fills target/duration/count with sensible defaults for the current state. */
export function resolveWhatIf(w: World, wi: WhatIf): WhatIf {
  const d = WHATIF_DEFAULTS[wi.kind];
  const r: WhatIf = { ...wi, durationMin: wi.durationMin ?? d.durationMin, count: wi.count ?? d.count };
  if (!r.target) {
    if (wi.kind === "crane_fault") r.target = (w.cranes.find((c) => c.state === "working") ?? w.cranes.find((c) => c.state !== "fault" && w.berthMap[c.berthId].shipId) ?? w.cranes[0]).id;
    if (wi.kind === "ship_delay") r.target = (w.ships.find((s) => s.state === "berthing") ?? w.ships.find((s) => s.state === "approach") ?? w.ships.find((s) => s.state === "anchorage"))?.id;
    if (wi.kind === "rake_delay") r.target = (w.rakes.find((x) => x.state !== "departed") ?? w.rakes[0])?.id;
  }
  return r;
}

export function applyWhatIf(w: World, input: WhatIf): { affected: string[]; wi: WhatIf } {
  const wi = resolveWhatIf(w, input);
  const durS = (wi.durationMin ?? 30) * 60;
  const affected: string[] = [];
  switch (wi.kind) {
    case "crane_fault": {
      const c = w.craneMap[wi.target ?? ""];
      if (c) { faultCrane(w, c, durS); affected.push(c.id, c.berthId); }
      break;
    }
    case "ship_delay": {
      const s = w.shipMap[wi.target ?? ""];
      if (!s) break;
      affected.push(s.id);
      if (s.state === "approach") { s.eta += durS; s.delayMin += wi.durationMin ?? 0; schedule(w, s.eta, "arrive", s.id, s.eta); }
      else if (s.state === "berthing" && s.readyAt !== undefined) { s.readyAt += durS; s.delayMin += wi.durationMin ?? 0; schedule(w, s.readyAt, "berth_ready", s.id, s.readyAt); }
      else if (s.state === "anchorage") { s.holdUntil = w.t + durS; schedule(w, s.holdUntil, "retry_alloc"); }
      alert(w, "warn", "docking", `${s.name} delayed ${wi.durationMin} min`, s.id);
      break;
    }
    case "weather_stop": {
      w.weatherUntil = w.t + durS;
      schedule(w, w.weatherUntil, "weather_end");
      for (const c of w.cranes) if (c.state === "waiting_truck" && !c.containerId) { releaseTrucks(w, c, true); setCraneState(w, c, "idle"); }
      alert(w, "risk", "crane", `Weather stop: cranes paused ${wi.durationMin} min`);
      affected.push(...w.cranes.filter((c) => c.state !== "fault").map((c) => c.id).slice(0, 6));
      break;
    }
    case "rake_delay": {
      const r = w.rakeMap[wi.target ?? ""];
      if (!r) break;
      r.departAt += durS; // departure slips; the loading cut-off stays until someone re-plans
      schedule(w, r.departAt, "rake_depart", r.id);
      alert(w, "warn", "rake", `Rake ${r.id} delayed ${wi.durationMin} min`, r.id);
      affected.push(r.id);
      break;
    }
    case "driver_shortage": {
      const on = w.drivers.filter((d) => d.onDuty && d.truckId);
      const n = Math.min(wi.count ?? 8, on.length);
      for (let i = 0; i < n; i++) {
        const d = on.splice(int(w.rng.faults, 0, on.length - 1), 1)[0];
        d.offUntil = w.t + durS; schedule(w, d.offUntil, "driver_return", d.id); affected.push(d.id);
      }
      alert(w, "risk", "driver", `${n} drivers unavailable for ${wi.durationMin} min`);
      break;
    }
    case "surge": {
      const n = wi.count ?? 4;
      for (let i = 0; i < n; i++) { const s = addSurgeShip(w, Math.round(w.t + 120 + i * 100 + int(w.rng.surge, 0, 60))); affected.push(s.id); }
      alert(w, "warn", "docking", `${n} extra ships inbound within ${Math.round((120 + n * 100) / 60)} min`);
      break;
    }
  }
  void pick;
  return { affected: affected.slice(0, 10), wi };
}
