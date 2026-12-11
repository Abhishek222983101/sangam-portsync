---
doc: prd (traceability: booklet → requirements → prototype)
status: filled
last_updated: 2026-12-11
---

# PRD: every PS-02 demand, traced
Source: booklet PS-02 pp. 6–8 (`docs/research/booklet.txt` lines 288–470). VISION ids (FR-xx) are the production design; PR-xx are the prototype rows in `03-SYSTEM/SYSTEM-ARCHITECTURE.md §2`.

| # | Booklet text (verbatim or near) | FR (vision) | PR (prototype) | Covered how |
|---|---|---|---|---|
| 1 | "one connected platform that sees every resource, synchronizes them and recommends the best decision at every step" | FR-01, FR-07 | PR-01–03, PR-10 | Twin + Conductor cards |
| 2 | Pain: manual resource allocation | FR-05, FR-06 | PR-06–08 | Scored berth, crane split, Hungarian truck+driver |
| 3 | Pain: idle cranes and vehicles | FR-02 | PR-04, PR-09, PR-12 | Idle KPIs; pre-staging; proof deltas |
| 4 | Pain: container waiting time | FR-10, FR-13 | PR-13, PR-15 | Lifecycle + rake fill by cut-off |
| 5 | Pain: dock congestion | FR-03, FR-04 | PR-05, PR-06 | Anchorage queue, berth scoring |
| 6 | Pain: poor coordination (silos) | FR-01, FR-07 | PR-02, PR-10 | One plan across berth → dispatch |
| 7 | Pain: no centralized visibility | FR-01, FR-02 | PR-03, PR-04 | Live twin + health score |
| 8 | Pain: delayed dispatch | FR-13 | PR-15 | Rake at-risk alerts, fill plan |
| 9 | Flow: Ship Arrives → Dock → Crane → Vehicle → Driver → Warehouse → Rail/Road | all | PR-02 | Exactly the sim's event chain |
| 10 | A. Live dashboard: ships, cranes, vehicles, drivers, docks, containers; port health score; KPIs (turnaround, fleet availability, dock occupancy) | FR-01, FR-02 | PR-03, PR-04 | Control room |
| 11 | B. Ship arrival tracking with priority, cargo load, ETA | FR-03 | PR-05 | Ship strip + list |
| 12 | B. Berth status occupied / vacant / under maintenance | FR-04 | PR-05 | Berth labels; B6 maintenance in the scenario |
| 13 | B. Automatic dock allocation | FR-04 | PR-06 | `conductor.allocateBerth` |
| 14 | C. Evaluates vehicle, driver, crane availability, dock occupancy, fuel, equipment health, container priority, warehouse capacity, distance | FR-06 | PR-08 | `truckCost` / `berthScore` factors, all named |
| 15 | C. Recommends best vehicle, driver, crane and estimated dispatch time | FR-07 | PR-10, PR-15 | Cards + rake ETA |
| 16 | D. Vehicle registry with fuel, health, status | FR-09 | PR-14 | `/fleet` Trucks |
| 17 | D. Driver duty status and trip management | FR-09 | PR-14 | `/fleet` Drivers, duty-hour guard |
| 18 | D. Maintenance scheduling | FR-09 | PR-14 | Maintenance tab, fault → job |
| 19 | E. Lifecycle board: waiting → allocated → loading slot → in transit → delivered | FR-10 | PR-13 | `/containers` board |
| 20 | E. Tracking by container ID, bill of lading or booking number | FR-11 | PR-13 | Search |
| 21 | E. Yard location and condition data for sensitive cargo | FR-11 | PR-13 | Yard block + reefer temp + IMDG |
| 22 | F. Warehouse and yard capacity monitoring with early warnings | FR-12 | PR-15, PR-16 | 80/85/90% alerts |
| 23 | F. Rail and road dispatch planning | FR-13 | PR-15 | Rake fill vs road |
| 24 | G. Instant alerts for docking events, gate passes, capacity limits | FR-14 | PR-16 | Alerts drawer |
| 25 | G. Fuel, utilization and trip analytics with AI insights | FR-15 | PR-04, PR-12 | KPI fuel/CO₂, proof insights sentence |
| 26 | §5 Digital twin: ships on approach, berth status, crane activity, trucks on the move, rail yard load; watch it run; test "what if"; gives the engine a true picture | FR-01, FR-08 | PR-03, PR-11 | Twin + what-if fork |
| 27 | Necessary: twin updates live and supports "what if" testing | FR-08 | PR-11 | ✔ |
| 28 | Necessary: automatic allocation of dock, crane, vehicle, driver with a clear recommendation shown to the operator | FR-07 | PR-06–10 | ✔ |
| 29 | Necessary: simulated data acceptable | — | all | Footer label |
| 30 | Necessary: show measurable impact (turnaround, idle time, dock occupancy or fuel cost) | FR-16 | PR-12 | Proof: all four, with CI |
| 31 | Necessary: comparison with existing systems | — | — | PPT slide 4, VISION §2.4 |
| 32 | Innovation: AI forecasting, predictive maintenance | FR-19 | — (vision) | Deck |
| 33 | Innovation: IoT sensors, GPS tracking | FR-01 (ingest) | simulated streams | Deck + sim |
| 34 | Innovation: offline-capable tracking | FR-18 | — (vision) | Driver PWA in deck |
| 35 | Innovation: carbon emission monitoring | FR-20 | PR-04 (CO₂ KPI) | ✔ partial |
| 36 | Innovation: drone-assisted surveillance | — | — | Roadmap mention only |
| 37 | Innovation: blockchain-enabled documentation and customs integration | FR-21 | — (vision) | DCSA eBL + optional ledger, deck |
| 38 | Innovation: voice or chat assistant for operators | FR-17 | PR-18 (stretch) | Explain copilot |
| 39 | Expected outcome: reduced turnaround; optimized cranes/vehicles/drivers; lower fuel cost; real-time visibility; faster decisions; scalable base | FR-16 | PR-12 | Proof numbers |
