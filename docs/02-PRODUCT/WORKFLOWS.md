---
doc: workflows (demo journeys = e2e scripts)
status: filled
last_updated: 2026-12-11
---

# Demo journeys

## J0: The judge tour (7 stops = the booklet's flow)
Start: "Start the judge tour" on `/` or in the header. The TourBar shows "Stop n of 7" with back/next and a one-line task.
| Stop | Booklet step | Page | What the judge sees / does |
|---|---|---|---|
| 1 | Ship arrives | `/twin` | Press Run the day; ships appear on approach; the ship strip shows priority, moves, ETA |
| 2 | Dock allocation | `/decisions?kind=berth` | The latest berth decision: 5 panels, the FCFS option rejected and why |
| 3 | Crane assignment | `/decisions?kind=crane` | Crane split ∝ moves; a lent crane; the "no crossing" guardrail |
| 4–5 | Vehicle + driver assignment | `/decisions?kind=truck_batch` | Hungarian batch: options matrix summary, infeasible pairs (fuel reserve, duty hours, hazmat) |
| 6 | Warehouse | `/ops?tab=yard` | Yard fill bars with 80/85/90 marks, reefer/IMDG zones |
| 7 | Rail / road dispatch | `/ops?tab=yard#rakes` | Rake cards: fill %, cut-off, at risk |
| Finish | Impact | `/proof` | Manual vs Conductor, 30 seeds, CIs. Then "See what we build next" → `/vision` |
**e2e:** click through all stops; each lands on a non-empty state after 60 s of sim at 60×.

## J1: "Run the day" (the judge's first 30 seconds)
1. Open `/twin` (or "Open the live twin" on `/`). The twin is paused at 00:00 with one line and **Run the day**.
2. Press it. Ships enter from the approach lane; the Conductor berths them (blue ring on the berth), cranes start, trucks shuttle, the yard fills, a rake loads at the siding.
3. Set the speed to 15×. Cards appear in the rail: "Berth MSC ANNA at B3, not B1 (FCFS): saves 6 min (est.)", each with factor bars.
4. The health score and KPIs move.
**e2e:** click Run → after 3 s at 60× at least 1 decision card and health > 0.

## J2: "Break something" (the what-if)
1. Mid-run, click **Break a crane** (defaults to the busiest working crane, e.g. QC-07, 30 min).
2. The twin pauses. A compare card: "Keep plan: MSC ANNA +38 min, 2 ships wait · Re-plan: move QC-09 B4→B3, re-route 6 trucks: +1 min."
3. **Approve.** The run resumes; QC-07 red; QC-09 slides over; trucks re-route (blue ring). Alert "QC-07 fault" + a maintenance job.
**e2e:** inject → compare card visible ≤ 1 s → approve → decision status `approved`.

## J3: "Prove it" (measurable impact)
1. Click **Proof**. The sheet runs 30 seeds (progress) in ≤ 3 s.
2. Headline: "Over 30 simulated rush hours, Conductor cut average turnaround by X min (Y%)…" with CI rows for turnaround, anchorage wait, crane idle, truck idle, berth occupancy, rake on-time, fuel.
3. Ghost twins replay seed 1, manual vs Conductor, side by side; the manual side's anchorage queue visibly grows.
**e2e:** open proof → result rendered, 7 KPI rows, the seeds label says 30.

## J4: "Where's my box?" (tracking)
1. `/containers` → paste a container ID from a ship card (or a B/L).
2. Card: state, ship, yard block Y7 (reefer), temp −18.2 °C vs setpoint −18 °C, dispatch: rail, rake R-03 at 02:40, history.
**e2e:** search a seeded ID → card shows the same state as the twin.
