# engine/

The simulation and the decision engine. Pure TypeScript: no DOM, no network, no `Math.random`, no `Date.now`. The same seed always gives the same day.

| File | Role |
|---|---|
| `types.ts` | The shared contract (ships, berths, cranes, trucks, decisions, KPIs, frames) |
| `rng.ts`, `queue.ts` | Seeded random streams, time-ordered event queue |
| `world.ts`, `sim.ts` | The port and the event loop |
| `policy/baseline.ts` | Manual first-come-first-served rules (what planners do by hand) |
| `policy/conductor.ts` | The decision engine |
| `assign/hungarian.ts` | Min-cost truck and driver matching |
| `score.ts`, `decisions.ts` | Weights, scores, the five-panel decision record |
| `inject.ts`, `fork.ts` | What-if disruptions and keep-vs-re-plan forks |
| `proof.ts` | Paired-seed statistics with 95% intervals |
