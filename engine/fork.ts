/** Fork the live world twice (keep vs re-plan), run both for the horizon with the same RNG substreams, compare. Never mutates the live world. */
import { applyWhatIf } from "./inject";
import { computeKpi } from "./kpi";
import { replanDecision } from "./decisions";
import { conductor, freezeQuotas } from "./policy/conductor";
import { runUntil } from "./sim";
import type { KpiSummary, WhatIf, WhatIfResult } from "./types";
import type { World } from "./world";

const shipMinutes = (w: World) => w.ships.reduce((a, s) => (s.arrivedAt === undefined ? a : a + ((s.departedAt ?? w.t) - s.arrivedAt) / 60), 0);

export interface ForkOutcome { shipsCounted: number; keep: KpiSummary; replan: KpiSummary; shipMinutesSaved: number; affected: string[]; wi: WhatIf }

export function forkBranches(live: World, input: WhatIf, horizonMin = 60): ForkOutcome {
  const keep = structuredClone(live);
  const re = structuredClone(live);
  const end = live.t + horizonMin * 60;
  if (keep.policy === "conductor") freezeQuotas(keep, end); // "keep the plan" = operator does nothing
  const a = applyWhatIf(keep, input);
  applyWhatIf(re, a.wi); // identical disruption (same substreams, same state)
  re.policy = "conductor"; re.replanOn = true;
  conductor.onDisruption(re, a.wi);
  runUntil(keep, end); runUntil(re, end);
  return { keep: computeKpi(keep), replan: computeKpi(re), shipMinutesSaved: shipMinutes(keep) - shipMinutes(re), shipsCounted: keep.ships.filter((s) => s.arrivedAt !== undefined).length, affected: a.affected, wi: a.wi };
}

/** Pure with respect to the live world except that the pending replan Decision is appended to its decision list. */
export function forkCompare(live: World, input: WhatIf, horizonMin = 60): WhatIfResult {
  const o = forkBranches(live, input, horizonMin);
  const actions = [
    live.policy === "baseline" ? "switch the plan from manual rules to the Conductor" : "re-score berths and cranes",
    o.wi.kind === "crane_fault" ? "lend an idle neighbour crane" : o.wi.kind === "driver_shortage" ? "recall standby drivers" : "re-match trucks to cranes",
  ];
  const decision = replanDecision(live, o.wi, o.keep, o.replan, horizonMin, { affected: o.affected, actions, shipMinutesSaved: o.shipMinutesSaved, ships: o.shipsCounted });
  return { whatIf: o.wi, horizonMin, keep: o.keep, replan: o.replan, decision };
}
