# Lane A report (engine, worker, proof)

Status: A1, A2, A3 built. `pnpm vitest run --reporter=dot` = 32 tests green (3 files in `tests/`). `pnpm proof` writes `data/proof/latest.json`.

## Files
- engine: `rng, queue, iso6346, layout, world, ops, sim, kpi, score, decisions, inject, fork, proof, index` .ts; `assign/hungarian.ts`; `policy/{types,baseline,conductor}.ts`
- data: `data/scenarios/goes-rush.json`, `data/layout/port-layout.json` (incl. berth-to-block travel tables), `data/proof/latest.json`
- worker: `protocol.ts` (zod in, typed out), `runner.ts` (pure, testable), `sim.worker.ts`, `client.ts` (`SimClient`)
- tools/proof.mts, vitest.config.ts (tests only under `tests/`), tests: `engine-basics`, `engine-sim`, `worker`

## Proof headline (30 seeds, paired, 95% t-CI)
| KPI | baseline | conductor | diff (CI) |
|---|---|---|---|
| Ship turnaround (min) | 81.5 | 65.0 | -16.6 [-18.3, -14.9] |
| Crane idle (%) | 50.6 | 31.8 | -18.9 [-19.8, -17.9] |
| Anchorage wait (min) | 49.0 | 35.9 | -13.2 [-14.8, -11.5] |
| Rakes on time (%) | 38.3 | 46.1 | +7.8 [3.9, 11.7] |
| Fuel (L) | 2274 | 1680 | -594 [-625, -564] |
| Moves/h | 232.7 | 259.4 | +26.6 [23.9, 29.3] |
Truck idle is 7 points HIGHER under the Conductor (pre-staged trucks wait under cranes and count as idle). Berth occupancy is equal.
Runtime: median ~50 ms per headless seed (one policy), max ~55 ms.

## Honest notes
- Baseline is not weakened: nearest free truck with any free driver, keeps 2 trucks per crane, equal crane quotas, FCFS berth, first-block yard (reefer/IMDG zones respected), no pre-staging. It does not check fuel/hazmat at dispatch (detour/driver-swap penalties) and ignores duty hours.
- [ASSUMED] all moves are discharge moves (no load moves); lending B6 (maintenance) cranes to B5 is allowed; yard fill stays low (about 19%) so yard congestion never really bites; rake fill is only partly policy-sensitive.
- Conductor audit counters (test): zero low-fuel, duty-hour, hazmat, zone violations; no crane crossing; no maintenance/draft violation (both policies).
- Fuel gap is partly mechanical (baseline detours/refuels, longer hauls); treat as sim output, not a promise.
- Live re-plan for a Conductor run is small (the Conductor already adapts each 15 s); for a Baseline run, "re-plan" switches to the Conductor.

## API (import from `@/engine` i.e. `engine/index.ts`)
```ts
createRun(seed: number, policy: Policy): Run            // Run = {w, running, speed, pending}
step(run, n = 1): void;  runUntil(run, t: number): void;  runToCompletion(run): void;  isDone(run): boolean
setPolicy(run, policy): void
getFrame(run): Frame;  getKpi(run): KpiSummary;  getSnapshot(run): Snapshot
getDecisions(run): Decision[]   // newest first
getAlerts(run): Alert[]         // newest first
getShips/getBerths/getYard/getRakes(run)
getFleet(run): { trucks: Truck[]; drivers: Driver[]; cranes: (Crane & {truckId?, queue, targetBerth})[] }
getContainers(run, filter?: { state?, shipId?, limit? }): Container[]   // with history
containerCounts(run): Record<ContainerState, number>
searchContainers(run, ref: string, max = 8): Container[]                // id / B/L / booking, messy input ok
injectWhatIf(run, wi: WhatIf, horizonMin = 60): WhatIfResult            // forks, never mutates the sim; registers pending replan decision
decide(run, id, "approve" | "override", reason?): Decision | undefined  // approve = apply disruption + switch live run to Conductor re-plan
runProofSync(seeds: number, scenarioId?: string): ProofResult
runProof(seeds, onProgress?(done,total), cancelled?()): ProofResult
```
Worker (`worker/client.ts`): `new SimClient(onMsg)`; `init(seed, policy) play() pause() step() reset() setSpeed(x) setPolicy(p) inject(whatIf) decide(id, 'approve'|'override', reason?) runProof(10|30|100) cancelProof() query(ref) terminate()`.
`WorkerOut` = `frame` (<=10/s) | `snapshot` (<=1/s and on any decision/alert change) | `whatif {result}` | `proof {progress 0..1}` | `proof_done {result}` | `query_result {ref, matches}` | `alert` | `done {t}` | `error {message}`.
Speed = simulated seconds per wall second (default 60; clamp 0.25..1200). Events hard-capped at 3,000,000 per run.
