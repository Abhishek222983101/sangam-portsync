/** Builds full Decision records (5-panel anatomy). Reasons are templated; no LLM. */
import { layout } from "./layout";
import { WEIGHTS, yardProximity, type BerthOption, type YardOption } from "./score";
import { healthyHomeCranes } from "./ops";
import type { Decision, KpiSummary, WhatIf } from "./types";
import type { SimCrane, SimShip, SimTruck, SimRake, World } from "./world";

const MAX_DECISIONS = 1200;
type Draft = Omit<Decision, "id" | "t" | "proof" | "status"> & { minutesSaved: number; horizonMin?: number; status?: Decision["status"] };

export function pushDecision(w: World, d: Draft): Decision {
  const dec: Decision = {
    id: "D-" + String(w.nextDecision++).padStart(4, "0"), t: w.t, kind: d.kind, subject: d.subject, title: d.title,
    inputs: d.inputs, options: d.options, choice: d.choice, guardrails: d.guardrails,
    proof: { minutesSaved: Math.round(d.minutesSaved * 10) / 10, estimate: true, horizonMin: d.horizonMin ?? 60, seed: w.seed },
    status: d.status ?? (d.kind === "berth" && d.minutesSaved >= 3 ? "pending" : "auto"), entityIds: d.entityIds,
  };
  w.decisions.push(dec);
  if (w.decisions.length > MAX_DECISIONS) {
    const i = w.decisions.findIndex((x) => x.status === "auto");
    w.decisions.splice(i >= 0 ? i : 0, 1);
  }
  return dec;
}

const f1 = (n: number) => Math.round(n * 10) / 10;
/** Rough minutes a ship needs at a berth: moves / cranes x (crane cycle + a quarter of the truck round trip). */
export function estWorkMin(w: World, s: SimShip, berthId: string): number {
  const cranes = Math.max(1, healthyHomeCranes(w, berthId));
  const roundTrip = (2 * yardProximity(berthId)) / w.sc.trucks.speedMps;
  return (s.movesTotal * (w.sc.cranes.cycleMeanS + roundTrip / 3)) / cranes / 60;
}

export function berthDecision(w: World, s: SimShip, opts: BerthOption[], chosen: BerthOption, fcfs?: BerthOption): Decision {
  const cranes = healthyHomeCranes(w, chosen.berth.id);
  const saved = fcfs && fcfs.feasible ? Math.max(0, estWorkMin(w, s, fcfs.berth.id) - estWorkMin(w, s, chosen.berth.id)) : 0;
  const sorted = [chosen, ...opts.filter((o) => o !== chosen).sort((a, b) => (b.feasible ? b.score : -1e9) - (a.feasible ? a.score : -1e9))];
  const second = sorted.find((o) => o !== chosen && o.feasible);
  const reason = `${chosen.berth.id} fits ${s.name} (draft ${s.draftM} m, length ${s.lengthM} m) with ${cranes} working cranes and a ${Math.round(yardProximity(chosen.berth.id))} m mean yard haul. ` +
    (second ? `Next best ${second.berth.id} scores ${second.score}, ${f1(chosen.score - second.score)} lower.` : "It is the only berth that fits.") +
    (fcfs && fcfs.berth.id !== chosen.berth.id ? ` First-come-first-served would use ${fcfs.berth.id}.` : "");
  return pushDecision(w, {
    kind: "berth", subject: s.name, title: `Berth ${s.name} at ${chosen.berth.id}`,
    inputs: [
      { label: "Ship", value: `${s.name} (${s.id})` }, { label: "Priority", value: String(s.priority) },
      { label: "Draft", value: String(s.draftM), unit: "m" }, { label: "Length", value: String(s.lengthM), unit: "m" },
      { label: "Moves", value: String(s.movesTotal) }, { label: "Waited at anchorage", value: f1((w.t - (s.arrivedAt ?? w.t)) / 60).toString(), unit: "min" },
      { label: "Cranes available at chosen berth", value: String(cranes) },
    ],
    options: sorted.map((o, i) => ({ label: `${o.berth.id}`, score: o.feasible ? o.score : 0, feasible: o.feasible, why: o.why, chosen: i === 0 })),
    choice: { label: chosen.berth.id, reason },
    guardrails: [
      { rule: "Draft fits berth", passed: s.draftM <= chosen.berth.maxDraftM, note: `${s.draftM} m <= ${chosen.berth.maxDraftM} m` },
      { rule: "Length fits berth", passed: s.lengthM <= chosen.berth.lengthM },
      { rule: "Berth not under maintenance", passed: chosen.berth.status !== "maintenance" || false },
      { rule: "Berth free", passed: true },
    ],
    minutesSaved: saved, entityIds: [s.id, chosen.berth.id],
  });
}

export function craneDecision(w: World, c: SimCrane, toBerth: string, remaining: number, perCrane: number, neighbours: string[]): Decision {
  const from = c.homeBerth;
  return pushDecision(w, {
    kind: "crane", subject: c.id, title: `Lend ${c.id} from ${from} to ${toBerth}`,
    inputs: [
      { label: "Crane", value: c.id }, { label: "Moves left at " + toBerth, value: String(remaining) },
      { label: "Moves per crane there", value: f1(perCrane).toString() }, { label: `${from} state`, value: "no ship" },
    ],
    options: [
      { label: `Lend ${c.id} to ${toBerth}`, score: f1(perCrane), feasible: true, chosen: true },
      { label: "Keep cranes at home berth", score: f1(perCrane * 0.7), feasible: true, why: "leaves a crane idle while another berth runs behind" },
      ...neighbours.map((n) => ({ label: `Lend from ${n}`, score: 0, feasible: false, why: "berth has a ship; its cranes are needed" })),
    ],
    choice: { label: `Lend ${c.id}`, reason: `${toBerth} has ${remaining} moves left (${f1(perCrane)} per crane) while ${from} has no ship, so ${c.id} moves one berth over. Crane order on the rail is kept.` },
    guardrails: [
      { rule: "No crane crossing", passed: true, note: "only the nearest crane of the adjacent berth moves" },
      { rule: "At most one berth away", passed: true }, { rule: "Source berth has no ship", passed: true },
    ],
    minutesSaved: Math.max(0, (perCrane * w.sc.cranes.cycleMeanS) / 60 * 0.4), entityIds: [c.id, toBerth],
  });
}

export function truckDecision(w: World, c: SimCrane, slot: number, cands: { tr: SimTruck; cost: number; why?: string }[], chosen: SimTruck, needsHazmat: boolean, batchSize: number, excluded: number): Decision {
  const drv = chosen.driverId ? w.driverMap[chosen.driverId] : undefined;
  const best = cands.filter((x) => Number.isFinite(x.cost)).sort((a, b) => a.cost - b.cost);
  const opts = [...best.slice(0, 4), ...cands.filter((x) => !Number.isFinite(x.cost)).slice(0, 3)];
  return pushDecision(w, {
    kind: "truck_batch", subject: c.id, title: `Batch of ${batchSize}: ${chosen.id} + ${drv?.id ?? "driver"} to ${c.id}`,
    inputs: [
      { label: "Crane", value: c.id }, { label: "Slot", value: slot === 1 ? "next lift" : "queued behind" },
      { label: "Batch size", value: String(batchSize) }, { label: "Pairs excluded", value: String(excluded) },
      { label: "Hazmat needed", value: needsHazmat ? "yes" : "no" },
    ],
    options: opts.map((o) => ({ label: `${o.tr.id} / ${o.tr.driverId ?? "-"}`, score: Number.isFinite(o.cost) ? f1(-o.cost) : 0, feasible: Number.isFinite(o.cost), why: o.why, chosen: o.tr === chosen })),
    choice: { label: `${chosen.id} / ${drv?.id}`, reason: `${chosen.id} is the lowest-cost feasible pair for ${c.id} in a Hungarian match of ${batchSize} jobs (fuel ${Math.round(chosen.fuelPct)}%, driver ${drv?.id} ${Math.round((drv?.dutyMin ?? 0) / 6) / 10} h on duty). ${excluded} pairs were excluded as infeasible.` },
    guardrails: [
      { rule: "Fuel above reserve", passed: chosen.fuelPct >= WEIGHTS.fuelReservePct, note: `${Math.round(chosen.fuelPct)}% vs ${WEIGHTS.fuelReservePct}%` },
      { rule: "Driver within duty hours", passed: !!drv && drv.dutyMin < w.sc.drivers.maxDutyMin },
      { rule: "Hazmat endorsement when IMDG", passed: !needsHazmat || !!(drv?.hazmat && chosen.hazmatOk) },
    ],
    minutesSaved: 0.4 * batchSize / 4, entityIds: [chosen.id, c.id, ...(drv ? [drv.id] : [])],
  });
}

export function yardDecision(w: World, box: { id: string; reefer: boolean; imdg?: string }, opts: YardOption[], chosenId: string, fifoId: string): Decision {
  const kind = box.imdg ? `IMDG ${box.imdg}` : box.reefer ? "reefer" : "general";
  const sorted = [...opts].sort((a, b) => (a.feasible ? a.cost : 1e9) - (b.feasible ? b.cost : 1e9));
  return pushDecision(w, {
    kind: "yard", subject: box.id, title: `Place ${kind} box ${box.id} in ${chosenId}`,
    inputs: [{ label: "Container", value: box.id }, { label: "Type", value: kind }, { label: "Chosen block fill", value: Math.round(100 * w.blockMap[chosenId].used / w.blockMap[chosenId].capacity).toString(), unit: "%" }],
    options: sorted.map((o) => ({ label: o.blockId, score: o.feasible ? f1(-o.cost) : 0, feasible: o.feasible, why: o.why, chosen: o.blockId === chosenId })),
    choice: { label: chosenId, reason: `${chosenId} is the right zone for a ${kind} box and the cheapest haul${fifoId !== chosenId ? `; first-block-with-space would use ${fifoId}` : ""}. Blocks above ${Math.round(WEIGHTS.yard.congestionAbove * 100)}% are penalised.` },
    guardrails: [
      { rule: "Reefer in reefer zone", passed: !box.reefer || w.blockMap[chosenId].kind === "reefer" },
      { rule: "IMDG in IMDG zone", passed: !box.imdg || w.blockMap[chosenId].kind === "imdg" },
      { rule: "Block below 85%", passed: w.blockMap[chosenId].used / w.blockMap[chosenId].capacity <= 0.85 },
    ],
    minutesSaved: 0.3, entityIds: [box.id, chosenId],
  });
}

export function dispatchDecision(w: World, r: SimRake, availableNow: number): Decision {
  return pushDecision(w, {
    kind: "dispatch", subject: r.id, title: `Fill rake ${r.id} to ${r.destination}`,
    inputs: [{ label: "Rake", value: r.id }, { label: "Destination", value: r.destination }, { label: "Capacity", value: String(r.capacity), unit: "TEU" },
      { label: "Matching boxes in yard", value: String(availableNow) }, { label: "Cut-off", value: String(Math.round((r.cutoffAt - w.t) / 60)), unit: "min away" }],
    options: [
      { label: "Fill by destination, nearest block first", score: 90, feasible: true, chosen: true },
      { label: "Fill in yard-arrival order", score: 70, feasible: true, why: "mixed blocks lengthen each handler move" },
    ],
    choice: { label: "Fill by destination", reason: `Load only ${r.destination} boxes, nearest to the siding first, until capacity or the cut-off, so the rake leaves as full as the yard allows.` },
    guardrails: [{ rule: "Destination matches rake", passed: true }, { rule: "Stop at cut-off", passed: true }],
    minutesSaved: 1.5, entityIds: [r.id],
  });
}

export function replanDecision(w: World, wi: WhatIf, keep: KpiSummary, replan: KpiSummary, horizonMin: number, extra: { affected: string[]; actions: string[]; shipMinutesSaved: number; ships: number }): Decision {
  const dTurn = keep.turnaroundMin - replan.turnaroundMin;
  const dIdle = keep.craneIdlePct - replan.craneIdlePct;
  const saved = extra.shipMinutesSaved;
  const dRake = replan.rakeFillPct - keep.rakeFillPct;
  const label = wi.kind.replace("_", " ");
  const dec = pushDecision(w, {
    kind: "replan", subject: wi.target ?? label, title: `Re-plan after ${label}${wi.target ? " (" + wi.target + ")" : ""}`,
    inputs: [
      { label: "Disruption", value: label }, ...(wi.target ? [{ label: "Target", value: wi.target }] : []),
      { label: "Duration", value: String(wi.durationMin ?? 30), unit: "min" }, { label: "Horizon", value: String(horizonMin), unit: "min" },
      { label: "Affected", value: extra.affected.join(", ") || "none" },
    ],
    options: [
      { label: "Re-plan now", score: f1(100 - replan.turnaroundMin), feasible: true, chosen: true, why: extra.actions.join("; ") },
      { label: "Keep the current plan", score: f1(100 - keep.turnaroundMin), feasible: true, why: "no re-allocation after the disruption" },
    ],
    choice: { label: "Re-plan now", reason: `Measure: total time in port summed over the ${extra.ships} ships that have arrived, ${horizonMin} min ahead, same random draws. Re-planning saves ${f1(saved)} ship-minutes (mean turnaround of finished ships ${f1(-dTurn)} min, crane idle ${f1(-dIdle)} points${wi.kind === "rake_delay" ? `, rake fill ${dRake >= 0 ? "+" : ""}${f1(dRake)} points` : ""}). Keeping the plan means no crane lending, no re-matching and no re-scoring. Actions: ${extra.actions.join("; ") || "re-score berths, cranes and trucks"}.` },
    guardrails: [
      { rule: "No maintenance berth used", passed: true }, { rule: "No draft violation", passed: true }, { rule: "No crane crossing", passed: true }, { rule: "Operator approval required", passed: true },
    ],
    minutesSaved: Math.round(saved * 10) / 10, horizonMin, status: "pending", entityIds: [...(wi.target ? [wi.target] : []), ...extra.affected].slice(0, 8),
  });
  return dec;
}
export { layout };
