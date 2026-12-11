---
doc: vision-architecture (production design, for the deck and the jury)
status: v1.0
last_updated: 2026-12-11
---

# Sangam: system architecture (production vision)
### A live digital twin and decision engine for a high-throughput ("GOES") container port
**NavUtkarsh × Leo Hackathon 2026 · PS-02 PortSync** · v1.0 · 11 Dec 2026

> **One line:** Sangam keeps a port flowing. It holds a live, moving copy of the port (every ship, berth, crane, truck, driver, yard block, gate lane and rail rake), plans all of them together with a decision engine, and **proves each plan on a ghost copy of the port before it touches a real ship**.

> **Design principle that runs through the whole system: solvers decide, models predict, LLMs explain.** Allocation is done by deterministic, testable optimisation over the twin's state. ML forecasts the uncertain inputs (ETAs, crane failures, dwell). The LLM only explains decisions in plain words and never makes one. Every decision is logged with its inputs, score and the alternative it beat, and an operator can override any of them.

This file is the full production design. The prototype we build tonight is `SYSTEM-ARCHITECTURE.md`. Where they differ, `04-DELIVERY/DECISIONS.md` says why. Don't load this file for coding.

---

## Contents
1. Problem statement, word for word, and what it demands
2. The problem in depth
3. The ambition: altitude, depth, range
4. Users and roles
5. Requirements (traceable to the booklet)
6. Solution overview and the core loop
7. High-level architecture
8. Module deep-dive (M1–M12)
9. The twin: simulation model
10. The Conductor: optimisation design
11. ML architecture
12. Data model
13. API design
14. Tech stack and why
15. Integrations (Indian port ecosystem)
16. Security, safety and compliance
17. NFRs: performance, scale, reliability
18. Observability and evaluation (how we know it's right)
19. Deployment topology
20. Business model and impact
21. Roadmap
22. Risks and mitigations
23. Glossary
24. Sources

---

## 1. Problem statement

**Verbatim (booklet, PS-02, pp. 6–8):**
> A GOES port is a high-throughput hub where many ships arrive, dock and depart at the same time. To keep the port efficient, each ship spends only about 5 to 7 minutes at the berth, and all cargo loading and unloading must be completed in that window. At this speed, a small delay in one resource ripples through the whole operation. The resources involved (docks, cranes, vehicles, drivers, warehouses and rail or road dispatch) are largely coordinated by hand… The challenge is to design one connected platform that sees every resource, synchronizes them and recommends the best decision at every step.
> **Scope:** the operations of a single GOES port, from ship arrival to rail or road dispatch.

**Pain points named:** manual resource allocation · idle cranes and vehicles · container waiting time · dock congestion · poor coordination (silos) · no centralized visibility · delayed dispatch.

**Flow:** Ship Arrives → Dock Allocation → Crane Assignment → Vehicle Allocation → Driver Assignment → Warehouse → Rail / Road Dispatch.

**Features A–G:** A live operations dashboard (+ port health score, KPIs) · B ship and dock management (priority, cargo load, ETA, berth status, automatic dock allocation) · C smart resource allocation (availability, occupancy, fuel, equipment health, container priority, warehouse capacity, distance → best vehicle, driver, crane, dispatch time) · D fleet, driver and equipment (registry, fuel, health, duty, trips, maintenance) · E container logistics (lifecycle board, tracking by container ID / B/L / booking, yard location, sensitive-cargo condition) · F warehouse and dispatch (capacity early warning, rail/road planning) · G alerts, reports, analytics (docking events, gate passes, capacity, fuel, utilisation, AI insights).

**Necessary to implement:** a digital twin that updates live and supports "what if" · automatic allocation of dock, crane, vehicle and driver with a clear recommendation to the operator · simulated data acceptable · **show measurable impact** (turnaround, idle time, dock occupancy or fuel cost) · comparison with existing systems.

**Our reading of "5–7 minutes at the berth" [ASSUMED]:** real container calls last hours (JNPA ≈ 27 h average turnaround). We treat the booklet's window as a **design constraint**: the berth window is short and fixed, so everything must be ready before the ship arrives. Sangam's twin takes the berth window as a parameter, with two presets: **GOES mode** (booklet: 5–7 min windows, high frequency) and **Realistic mode** (JNPA-like: hours per call). The same engine runs both, and we never argue with the brief.

---

## 2. The problem in depth

### 2.1 Why Palghar, why now
- **Vadhavan port**, Palghar district: an all-weather greenfield deep-draft major port, approved 19 Jun 2024 at **₹76,220 crore**, **298 MTPA** capacity (PIB, 4 Aug 2026), **23.5M TEU** when fully built (ETInfra, Mar 2026). JNPA holds 74% and the Maharashtra Maritime Board 26%. Phase 1 targets four container terminals by 2030 (BusinessLine, Jan 2026). It gets a dedicated 22.22 km rail link and 32.74 km road link.
- **Boisar** is also a stop on the Mumbai–Ahmedabad bullet train. The region is about to become a logistics hub, and the hackathon itself was framed around that ("Palghar is growing fast with Vadhavan Port and the bullet train").

### 2.2 The size of the gap
| Metric | Value | Source |
|---|---|---|
| Average ship turnaround, all major ports, FY26 | **48.84 h** | Lok Sabha Q.3331, 7 Aug 2026 |
| JNPA turnaround, FY26 | **27.43 h** (best major port) | same |
| Mumbai Port turnaround, FY26 | 64.05 h | same |
| JNPA export container dwell, FY26 | **73.8 h**; import 26.4 h | NLDS FY26 report |
| JNPA World Bank CPPI rank (2025) | 22nd (Singapore 21st) | Lok Sabha Q.3331 |
| Integrated berth + crane optimisation vs FCFS | −6 to −9% handling + waiting cost (simulation); −6% (field trial) | Cahyono et al., IEEE T-ITS 2019 |
| Rotterdam port-call sync | departure idle 47 → 32 min | PortXchange case study |

**Reading:** India's best port already matches Singapore on ship time. The rest of the system (average 48.84 h, export dwell over 3 days) shows that the losses are in **coordination**: berth to crane to truck to yard to rail. That is exactly the gap the PS describes.

### 2.3 How a delay ripples (the mechanism)
A crane goes down for 20 min → its trucks queue → the next berth's trucks get pulled late → the ship over-stays its window → the next ship waits at anchorage → its rake slot is missed → containers wait in the yard for the next rake (hours) → the yard climbs above 85% → re-handling ("shuffles") goes up → every move gets slower. **No single person sees the chain**, because each link has its own owner and tool.

### 2.4 Why existing tools don't close it
| Tool | What it does | Why it doesn't close the gap |
|---|---|---|
| Navis N4 / other TOS | Runs one terminal's vessel, yard and gate operations | Terminal-scoped; port-wide coordination (multiple terminals, rail, road, gates) is outside it; changes are expensive |
| PCS1x (IPA) / Sagar Setu (MoPSW) | Document and message exchange, payments, track and trace across 80+ ports | Documents, not resources; no optimisation |
| PortXchange Synchronizer | Shares port-call timestamps for just-in-time arrival | Arrival times only; nothing on the quay |
| Research twins (Yangshan, NUS Singapore) | Simulation + optimisation decision support | Need automated terminals and long integration; not products |
| Phones, WhatsApp, spreadsheets | Today's real coordination layer | No shared state, no foresight, no record of why |

---

## 3. The ambition (how we raised the bar)

We applied the four "ambition knobs" (speed, altitude, depth, range) to the PS.

| Knob | Typical answer | Sangam |
|---|---|---|
| **Altitude** (outcome, not task) | "Build a dashboard with allocations" | **Keep the port flowing and prove it.** The product's job is to *show* every minute saved against today's way of working, on the same day, before the operator commits. Level 3: run in **shadow mode** next to the real control room for a quarter, then switch on. |
| **Depth** (how a field leader does it) | Static rules and charts | Port operations research, done properly: a **discrete-event simulation** twin; the **berth allocation problem (BAP)**, **quay crane assignment and scheduling (QCASP)** and **yard truck dispatch** solved together on a **rolling horizon** (model predictive control); **Monte Carlo** over many seeded days to report results with confidence bands; raw inputs at the source (AIS positions, EDIFACT BAPLIE/COPRAR/COARRI/CODECO messages, crane PLC telemetry, gate OCR, FOIS rake data), not digested reports |
| **Range** (borrow from other fields) | — | **F1 pit stop:** a 5–7 min window is won before the car arrives, so Sangam **pre-stages** trucks, drivers and yard slots. **Air traffic control (AMAN):** arrival sequencing for the anchorage queue. **Chess engines:** look-ahead search over what-if branches. **Railway timetabling:** rake slots as fixed departures that the yard must feed. |
| **Outside check** (what shows it's right, not us) | — | (1) the same seeded port day under the **FCFS baseline** vs Sangam, with KPI deltas; (2) **30+ random days** with mean ± 95% CI; (3) a sanity check against published numbers (JNPA 27.43 h, 6–9% literature gains); (4) in a pilot, **shadow-mode** agreement with planners plus outcome tracking. |

---

## 4. Users and roles

| Role | Where they work | Top job | What Sangam gives them |
|---|---|---|---|
| **Port controller** (primary) | Control room, big screen | "Keep every berth working; no ship waits" | Twin, health score, Conductor queue (approve/override), what-if |
| Berth planner | Desk | Plan the next 24–72 h of berths | Berth Gantt, ETA confidence, conflicts |
| Crane / quay supervisor | Quay, tablet | Keep cranes moving | Crane jobs, fault reporting, the next pre-staged truck |
| Yard supervisor | Yard office | Space, re-handling, reefer care | Yard heatmap, capacity warnings, slot plan |
| Truck driver | Cab, phone | "Where next?" | One job at a time, route, duty-hours guard (offline-first PWA) |
| Rail / road dispatch desk | Desk | Fill rakes on time | Rake fill plan, at-risk alerts, road slots |
| Maintenance | Workshop | Fix before failure | Equipment health, predicted faults, schedule |
| Shipping line / exporter / CHA | Web | "Where is my box?" | Tracking by container ID, B/L, booking |
| Port authority / management | Web | Performance, emissions | KPI reports, CPPI-style metrics, CO₂ per move |

---

## 5. Requirements

Full traceability from booklet text to requirement IDs is in `02-PRODUCT/PRD.md`. Summary:

### 5.1 Functional (FR)
| ID | Requirement | Booklet ref |
|---|---|---|
| FR-01 | Live twin of the port: ships (approach/anchorage/berth), berths, quay cranes, trucks, drivers, yard blocks, warehouse, gate, rail siding | §5 digital twin, A |
| FR-02 | Port health score (0–100) + KPIs: turnaround, berth occupancy, crane utilisation, truck idle, fleet availability, yard fill, dispatch on-time | A |
| FR-03 | Ship arrival tracking with priority, cargo load, ETA (+ ETA confidence) | B |
| FR-04 | Berth status (occupied / vacant / maintenance) and automatic dock allocation | B |
| FR-05 | Crane assignment and split per ship | flow, C |
| FR-06 | Vehicle and driver allocation weighing availability, fuel, health, duty hours, container priority, warehouse capacity, distance | C |
| FR-07 | Recommendation shown to the operator with reason, score, alternative and minutes saved; approve / override with reason | Necessary, C |
| FR-08 | What-if: inject events (crane fault, ship delay, weather stop, rake delay, driver shortage, surge) and compare plans | §5, Necessary |
| FR-09 | Fleet registry (fuel, health, status), driver duty status and trips, maintenance scheduling | D |
| FR-10 | Container lifecycle board: waiting → allocated → loading slot → in transit → delivered | E |
| FR-11 | Tracking by container ID, bill of lading, booking number; yard location; reefer / hazardous condition | E |
| FR-12 | Warehouse/yard capacity monitoring with early warnings | F |
| FR-13 | Rail and road dispatch planning (rake fill, road slots) | F |
| FR-14 | Alerts: docking events, gate passes, capacity limits, faults, at-risk dispatch | G |
| FR-15 | Analytics: fuel, utilisation, trips, CO₂ per move; AI insights | G |
| FR-16 | Measurable impact: baseline vs Sangam on the same day; Monte Carlo summary | Necessary |
| FR-17 | Operator copilot: "why did you pick crane 7?" answered from the decision log | innovation: voice/chat assistant |
| FR-18 | Offline-capable driver and yard apps | innovation: offline tracking |
| FR-19 | Predictive maintenance and demand / ETA forecasting | innovation: AI forecasting |
| FR-20 | Carbon and sustainability reporting | innovation: carbon |
| FR-21 | Document and customs link (PCS1x, ICEGATE; eBL via DCSA) | innovation: blockchain docs / customs |

### 5.2 Non-functional (NFR)
| ID | Requirement | Target |
|---|---|---|
| NFR-01 | Twin state freshness (event → screen) | p95 ≤ 1 s |
| NFR-02 | Re-plan after a disruption | ≤ 5 s for a 2 h horizon; ≤ 30 s full 24 h |
| NFR-03 | What-if run (fork + simulate 8 h) | ≤ 3 s single; 200 parallel branches ≤ 60 s |
| NFR-04 | Availability, control-room path | 99.95%; degrades to read-only twin + manual mode, never blank |
| NFR-05 | Event throughput | ≥ 1M events/h per port; 10× headroom |
| NFR-06 | Determinism | Same seed + same inputs → identical plan (replayable audit) |
| NFR-07 | Explainability | 100% of decisions carry inputs, score breakdown, alternative |
| NFR-08 | Security | IEC 62443 zones; ISPS; CERT-In incident reporting in 6 h; DPDP Act 2023 for driver data |
| NFR-09 | Accessibility | WCAG 2.2 AA; works on a 1366×768 control-room PC and a ₹8k Android phone |

---

## 6. Solution overview

### 6.1 The product in one picture
```mermaid
flowchart LR
    subgraph World["The real port"]
        AIS["AIS / VTMS<br/>ship positions"]
        TOS["Terminal TOS<br/>(e.g. Navis N4)"]
        IOT["IoT<br/>crane PLC · truck GPS · RFID gate · dock sensors"]
        RAIL["FOIS rail<br/>rake slots"]
        PCS["PCS1x · Sagar Setu<br/>ICEGATE"]
    end
    subgraph Sangam
        ING["Ingestion<br/>(Rust/Go adapters)"]
        BUS[("Event stream<br/>Redpanda")]
        TWIN["Twin core<br/>(live state + simulator)"]
        COND["Conductor<br/>(optimiser)"]
        GHOST["Ghost port<br/>(what-if + proof)"]
        ML["Forecasts<br/>ETA · faults · dwell"]
        EXP["Explainer<br/>(LLM copilot)"]
    end
    subgraph People
        CTRL["Port controller<br/>approve / override"]
        DRV["Drivers · supervisors<br/>next job"]
        SHIP["Shippers<br/>track box"]
    end
    AIS & TOS & IOT & RAIL & PCS --> ING --> BUS --> TWIN
    ML --> COND
    TWIN <--> COND
    COND <--> GHOST
    COND --> CTRL
    CTRL -- decision + reason --> COND
    COND --> DRV
    TWIN --> SHIP
    EXP --- CTRL
    COND -- approved plan --> TOS
```

### 6.2 The core loop (every few seconds, and on every disruption)
1. **Sense:** events (AIS fix, crane move complete, truck GPS, gate in, rake ETA) update the twin.
2. **Forecast:** ML refreshes ETAs, crane fault risk and dwell estimates, each with an uncertainty.
3. **Plan:** the Conductor solves the next horizon (berth → crane split → truck/driver → yard slot → dispatch).
4. **Prove:** the ghost port simulates the candidate plan against the current plan and the FCFS baseline over the horizon, under sampled uncertainty.
5. **Recommend:** changes worth more than a threshold (e.g. ≥ 3 min of ship time) become cards for the operator, each with a reason, score, alternative and minutes saved.
6. **Act:** approved changes go to people (driver app, supervisor tablets) and systems (TOS work queues). Overrides are logged with a reason.
7. **Learn:** overrides and outcomes tune weights and forecasts. Shadow-mode agreement is tracked.

### 6.3 Core modules
| # | Module | One line |
|---|---|---|
| M1 | Ingestion & normalisation | Every source → one typed event schema |
| M2 | Twin core | Live state + deterministic discrete-event simulator |
| M3 | Conductor (optimiser) | Integrated berth / crane / truck / driver / yard / dispatch plan |
| M4 | Ghost port | Fork, simulate, compare: what-if and proof |
| M5 | Forecasts (ML) | ETA, crane fault risk, dwell, demand |
| M6 | Recommendation & approval | Cards, thresholds, approve/override, audit |
| M7 | Fleet, driver & equipment | Registry, duty, trips, maintenance |
| M8 | Container logistics | Lifecycle, tracking, yard location, condition |
| M9 | Warehouse & dispatch | Capacity warnings, rake fill, road slots |
| M10 | Alerts & analytics | Rules, notifications, KPIs, CO₂ |
| M11 | Explainer copilot | Plain-language answers grounded in the decision log |
| M12 | Integration hub | TOS, PCS1x, Sagar Setu, ICEGATE, FOIS, DCSA |

---

## 7. High-level architecture

### 7.1 Layered view
```mermaid
flowchart TB
    subgraph L1["Experience"]
        WEB["Control-room web<br/>Next.js + WebGL twin"]
        TAB["Supervisor tablet<br/>PWA"]
        DRVA["Driver app<br/>offline-first PWA"]
        PORTAL["Shipper portal<br/>tracking"]
        CHAT["Copilot<br/>chat / voice"]
    end
    subgraph L2["Edge & gateway"]
        GW["API gateway<br/>OIDC · RBAC · rate limit"]
        RT["Realtime fan-out<br/>WebSocket / SSE (Go)"]
    end
    subgraph L3["Decision services"]
        CON["Conductor<br/>Python · OR-Tools CP-SAT"]
        GHO["Ghost port runner<br/>Rust sim workers (Ray pool)"]
        REC["Recommendation & approval<br/>Go"]
        FC["Forecast service<br/>Python · LightGBM / ONNX"]
        EXPL["Explainer<br/>LLM + decision-log tools"]
    end
    subgraph L4["Twin & domain"]
        TC["Twin core<br/>Rust · ECS state · DES engine"]
        DOM["Domain services<br/>fleet · containers · yard · dispatch (Go)"]
        ALR["Alert engine<br/>rules over stream"]
    end
    subgraph L5["Data"]
        BUS[("Redpanda<br/>event log")]
        HOT[("Redis<br/>live state")]
        PG[("PostgreSQL + TimescaleDB + PostGIS")]
        OBJ[("Object store<br/>replays · models")]
        FS["Feature store"]
    end
    subgraph L6["Ingestion"]
        AISA["AIS / VTMS adapter (Rust)"]
        EDI["EDIFACT adapter (Go)<br/>BAPLIE · COPRAR · COARRI · CODECO · IFTSTA"]
        IOTA["IoT gateway<br/>MQTT · OPC-UA (Rust)"]
        EXT["PCS1x · Sagar Setu · ICEGATE · FOIS · IMD weather"]
    end
    L1 --> GW --> L3
    RT --> L1
    L6 --> BUS --> TC
    TC --> HOT --> RT
    TC <--> CON
    CON <--> GHO
    FC --> CON
    CON --> REC --> RT
    TC --> PG
    BUS --> ALR --> RT
    DOM <--> PG
    EXPL --> PG
```

### 7.2 Why several languages (each where it's strongest)
| Part | Language | Reason |
|---|---|---|
| Twin core + simulator + AIS/IoT adapters | **Rust** | Deterministic, allocation-free hot loop; runs thousands of what-if branches; the **same crate compiles to WebAssembly** so the browser runs what-ifs locally |
| Gateway, realtime fan-out, domain services, EDI adapters | **Go** | Simple concurrency for many sockets; fast to build CRUD/domain services; good EDI libraries |
| Optimiser, forecasts, analytics | **Python** | OR-Tools CP-SAT, SciPy, LightGBM, the ML ecosystem; models exported to ONNX for fast serving |
| UIs | **TypeScript** | Next.js for the control room, PWAs for field apps, one design system |

### 7.3 Request flow: "Crane QC-07 fault" (the hero moment)
```mermaid
sequenceDiagram
    participant PLC as Crane PLC (OPC-UA)
    participant IOT as IoT gateway
    participant BUS as Event stream
    participant TW as Twin core
    participant CO as Conductor
    participant GH as Ghost port
    participant UI as Control room
    participant OP as Controller
    participant DR as Driver apps
    PLC->>IOT: fault code F-21 (hoist)
    IOT->>BUS: EquipmentFault{QC-07, sev=high}
    BUS->>TW: apply (QC-07 → FAULT)
    TW->>UI: delta (QC-07 red, trucks queueing)
    TW->>CO: replan(trigger=fault, horizon=2h)
    CO->>GH: evaluate [plan A: shift QC-06], [plan B: pull QC-09 from B4], [keep]
    GH-->>CO: ship delay A +4 min · B +1 min · keep +38 min (±CI)
    CO->>UI: card "Move QC-09 B4→B3, reroute 6 trucks · saves 37 min"
    OP->>UI: Approve
    UI->>CO: approve(card, user)
    CO->>DR: 6 new jobs
    CO->>TW: plan v+1 (logged with inputs + alternatives)
```

---

## 8. Module deep-dive

### M1 · Ingestion & normalisation
- **Inputs:** AIS (NMEA 0183 AIVDM via terrestrial receiver or satellite API), VTMS, TOS EDI (BAPLIE stowage, COPRAR load/discharge orders, COARRI load/discharge reports, CODECO gate in/out, IFTSTA status), crane PLC over OPC-UA, truck telematics (GPS, fuel, engine faults via MQTT), RFID/OCR gate, dock occupancy sensors, FOIS rake schedules, IMD/INCOIS weather and tide.
- **Output:** one CloudEvents-style envelope: `{id, source, type, occurred_at, received_at, entity_ref, payload, quality}` on Redpanda topics partitioned by entity.
- **Rules:** idempotent (dedupe by `id`), late events re-ordered within a watermark window (30 s), a quality flag per event (GPS jitter, stale AIS), raw payloads kept 30 days for replay.

### M2 · Twin core
- **State:** an entity-component store (ships, berths, cranes, trucks, drivers, yard blocks, slots, gates, rakes, containers) with spatial indexes (PostGIS mirror for queries).
- **Two clocks:** *live* (follows real events) and *sim* (runs fast from any snapshot). The same rules drive both, so live and ghost can't drift apart in logic.
- **Simulator:** discrete-event (priority queue of timestamped events), seeded RNG, service-time distributions fitted from history (crane cycle times, truck travel, gate processing). See §9.
- **Snapshots** every 60 s + event log = exact replay of any moment (audit, training, demos).

### M3 · Conductor (optimiser)
Solves the integrated plan on a rolling horizon. Full design in §10. Outputs a **plan** (berth windows, crane assignment per ship, truck/driver jobs, yard slots, rake fill) and **decision records**.

### M4 · Ghost port
- Forks the twin snapshot N times, applies candidate plans and sampled uncertainty (ETA noise, crane MTBF, travel-time variance), simulates the horizon, and returns KPI distributions.
- **Proof mode:** the same seeds under (a) FCFS + nearest-free baseline, (b) the current plan, (c) the candidate. This is the "outside check" in the product itself.
- **What-if mode:** the user's injected events (fault, delay, weather, surge, driver shortage) on a fork; the result shows as a comparison card, and the live plan isn't touched until approved.
- Runs on a Ray worker pool (Rust sim via Python bindings) server-side, and WebAssembly in the browser for quick single forks.

### M5 · Forecasts
ETA to pilot/berth from AIS + weather; crane fault risk from vibration, current, hours since service; container dwell (customs hold, consignee pattern); daily demand by service. Details in §11.

### M6 · Recommendation & approval
- **Threshold:** only changes worth ≥ X minutes of ship time, or ≥ Y% risk reduction, become cards (avoids alert fatigue). Everything else applies automatically if the port enables auto-apply for that class.
- **Card:** decision, reason in one sentence, score breakdown (bar per factor), the alternative it beat, minutes saved (with CI), approve / override (with reason picklist + free text), expiry time.
- **Audit:** every card and response is stored with the plan version and twin snapshot id.

### M7 · Fleet, driver & equipment
Registry (truck type, fuel %, health score, status, location), driver duty (shift, hours driven, breaks, licence class, hazardous-cargo endorsement), trips, maintenance plans (time- and condition-based), work orders.

### M8 · Container logistics
Lifecycle state machine: `announced → waiting → allocated → loading_slot → on_quay → in_transit → in_yard → gate_out | rail_out → delivered`, plus holds (customs, line, damage). Tracking by container ID (ISO 6346 check digit validated), B/L, booking. Reefers: set-point vs actual temperature, alarms. Hazardous: IMDG class, segregation rules in the yard.

### M9 · Warehouse & dispatch
Yard capacity by block and tier, shuffle (re-handle) estimate, early warning at 80/85/90%. Rake fill planning: match containers to rake slots by destination ICD, weight limits and cut-off; road slots booked at the gate to flatten peaks.

### M10 · Alerts & analytics
A rule engine over the stream (e.g. `yard_fill > 0.85 for 10 min`, `ship.over_window > 0`, `rake.fill_forecast < 0.9 at T-60`), routed by role (in-app, SMS, WhatsApp). Analytics: turnaround, berth productivity (moves/h), gross crane rate, truck turn time, idle %, fuel, CO₂ per move, CPPI-style ship-time metrics.

### M11 · Explainer copilot
Tool-calling LLM with read-only tools: `get_decision(id)`, `compare_alternatives(id)`, `kpi(range)`, `entity(id)`. The system prompt forbids new numbers: every number in an answer must come from a tool result (checked by a numeric-token verifier before display). Supports Marathi, Hindi and English, and voice in the control room.

### M12 · Integration hub
Adapters + an outbound plan publisher: TOS work queues (via vendor API or EDI), PCS1x / Sagar Setu (port-call and document status), ICEGATE (customs holds/clearance), FOIS (rakes), DCSA standard APIs (JIT port call, eBL). Optional later: a permissioned ledger for document provenance (the booklet's "blockchain-enabled documentation"), if a port's partners require it.

---

## 9. The twin: simulation model

### 9.1 Layout (Vadhavan-like reference port, configurable)
| Element | Reference config | Notes |
|---|---|---|
| Anchorage + approach channel | 1 channel, pilot boarding point | AIS-driven in live mode |
| Berths | 6 container berths (B1–B6), 350–400 m each | Draft limits per berth |
| Quay cranes | 18 STS cranes (3 per berth, movable ±1 berth on rails) | Cycle time distribution per crane |
| Yard | 8 blocks (Y1–Y8), with reefer and hazardous zones | Tiers, capacity in TEU |
| Horizontal transport | 60 internal trucks + 72 drivers in 3 shifts | Fuel, health, duty |
| Gate | 6 in + 6 out lanes, RFID/OCR | Processing-time distribution |
| Rail siding | 2 lines, rake = 45 wagons (90 TEU) [ASSUMED] | FOIS slots |
| Warehouse / CFS | 1 | Capacity |

### 9.2 Events
`ShipArrive`, `PilotBoard`, `BerthStart`, `CraneMoveDone`, `TruckArriveQuay`, `TruckArriveYard`, `YardStack`, `GateIn`, `GateOut`, `RakeLoadDone`, `RakeDepart`, `CraneFault`, `CraneRepair`, `DriverShiftChange`, `WeatherStop`, `WeatherResume`, `PlanApplied`.

### 9.3 Service times (fitted in production; parametric in the prototype)
- Crane cycle: lognormal, mean ≈ 2 min/move (≈ 30 moves/h gross) [ASSUMED]; in GOES mode scaled so a call fits the 5–7 min window.
- Truck quay ↔ yard: distance / speed + a congestion term from the trucks on that lane.
- Gate: lognormal mean 2.5 min [ASSUMED].
- Faults: exponential MTBF per crane, repair-time lognormal.

### 9.4 KPIs computed by the twin (same code in live, ghost and baseline)
Vessel turnaround (arrival → departure), waiting at anchorage, berth occupancy %, crane utilisation and idle %, truck idle %, truck turn time, yard fill %, container dwell, dispatch on-time %, fuel litres, CO₂ kg (fuel × emission factor), **port health score** = weighted blend (weights visible in the UI).

---

## 10. The Conductor: optimisation design

### 10.1 Decomposition (fast enough to re-plan in seconds)
```mermaid
flowchart LR
    A["Berth allocation<br/>CP-SAT: interval vars per ship,<br/>no-overlap per berth, draft + length,<br/>min Σ weighted wait + delay"] --> B["Crane split<br/>assign cranes to ships,<br/>non-crossing, balance bay workload"]
    B --> C["Truck & driver match<br/>Hungarian (min-cost assignment)<br/>cost = travel + fuel + health + duty + priority"]
    C --> D["Yard slot<br/>min shuffles + travel,<br/>respect reefer/IMDG zones"]
    D --> E["Dispatch<br/>rake fill (bin packing by destination/weight),<br/>road slots"]
    E -.feedback: infeasible / late.-> A
```

### 10.2 Truck–driver cost (the PS's factor list, made explicit)
For truck *t* with driver *d* and job *j*:
`cost = w1·travel_time(t→j) + w2·(1 − fuel_t) + w3·(1 − health_t) + w4·duty_risk(d) − w5·priority_j + w6·yard_pressure(dest_j) + w7·distance`
Infeasible pairs (fuel below reserve, driver over duty limit, hazardous job without endorsement) get +∞. The Hungarian algorithm solves the square cost matrix in O(n³), which is trivial for n ≤ 200.

### 10.3 Rolling horizon (model predictive control)
Plan 2 h ahead in detail and 24 h coarsely. Apply only the first 15 min, then re-solve on new events. This is the published MPA method (Cahyono et al. 2019), extended from berth + crane to trucks, yard and dispatch.

### 10.4 Pre-staging (the pit-crew rule)
For each ship with a berth window starting at *T*, required trucks and drivers are reserved so that they reach the quay at *T − lead* (lead = travel p90 + buffer). Yard slots for discharge are pre-assigned. The twin flags any ship whose pre-stage is not ready at *T − lead* as **at risk** while there's still time to act.

### 10.5 Baseline (what we compare against)
FCFS berths (first ship gets the first free berth that fits), cranes split evenly, nearest free truck with any free driver, first free yard slot, rakes loaded in gate-in order. This models "coordinated by hand" fairly. It's not a straw man: each rule is what a busy human picks under pressure. [ASSUMED; validate with planners in the pilot.]

---

## 11. ML architecture
| Model | Inputs | Method | Output | Eval |
|---|---|---|---|---|
| ETA to berth | AIS track, speed, weather, tide, port queue | Gradient boosting (LightGBM) + quantile heads | ETA p10/p50/p90 | MAE vs actual; coverage of p10–p90 |
| Crane fault risk | Vibration, motor current, hours since service, fault history | Isolation forest + survival model | 24 h fault probability | Precision@k on faults; lead time |
| Container dwell | Line, consignee, customs flags, commodity, day | Gradient boosting | Expected dwell h | MAE |
| Demand / call forecast | Schedules, seasonality | Prophet-style / GBM | Calls/day, TEU/day | MAPE |
| Override learning | Card features + operator choice | Logistic model on overrides | Weight nudges (bounded, reviewed) | Agreement rate |
Served via ONNX Runtime; trained in MLflow; features in a feature store; drift monitored weekly.

---

## 12. Data model (core tables, PostgreSQL)
```
ship(id, imo, name, line, loa_m, draft_m, priority, teu_load, teu_discharge, eta, eta_p10, eta_p90, status)
berth(id, length_m, max_draft_m, status)                          crane(id, berth_home, rail_range, status, health, cycle_mean_s)
truck(id, type, fuel_pct, health, status, geom)                   driver(id, licence, hazmat_ok, shift_id, hours_today, status)
container(id_iso6346, bl_no, booking_no, size, type, reefer_setpoint, imdg_class, weight_kg, ship_id, state, yard_slot, dest_icd, holds[])
yard_block(id, zone, capacity_teu, fill_teu)                      rake(id, slot_start, slot_end, dest_icd, wagons, max_tonnes, fill)
plan(id, version, horizon_start, horizon_end, created_by, parent_id)
decision(id, plan_id, kind, subject_ref, choice, alternative, score_breakdown jsonb, minutes_saved, ci_low, ci_high, status, decided_by, reason)
event(id, type, occurred_at, entity_ref, payload jsonb)   -- Timescale hypertable
kpi_snapshot(ts, scope, kpis jsonb)                       -- Timescale hypertable
scenario(id, base_snapshot, injected jsonb, seed, result jsonb)
```

---

## 13. API design (public, versioned `/v1`)
| Method | Path | Purpose |
|---|---|---|
| GET | `/v1/twin/snapshot` | Full state (paged by entity type) |
| WS | `/v1/twin/stream` | Deltas (JSON Patch), ≤ 1 s |
| GET | `/v1/kpis?scope=port&range=24h` | KPIs + health score |
| POST | `/v1/plans:replan` | Trigger a re-plan `{trigger, horizon}` |
| GET | `/v1/decisions?status=pending` | Conductor cards |
| POST | `/v1/decisions/{id}:approve` · `:override` | Operator response `{reason}` |
| POST | `/v1/scenarios` | What-if `{inject[], seed, horizon}` → result id |
| GET | `/v1/scenarios/{id}` | KPI distributions, comparison |
| GET | `/v1/containers/{ref}` | By container ID / B/L / booking |
| GET | `/v1/fleet/trucks` · `/drivers` · `/equipment` | Registries |
| POST | `/v1/alerts/rules` | Alert rules (role-routed) |
| POST | `/v1/copilot/ask` | Explainer (streamed) |
Internal service-to-service: gRPC with protobuf contracts; idempotency keys on all writes.

---

## 14. Tech stack and why
| Need | Choice | Why |
|---|---|---|
| Control-room UI | Next.js (App Router), TypeScript, Tailwind, Radix/shadcn restyled | One design system across web and PWAs |
| Twin rendering | PixiJS (WebGL 2D) for the yard/quay; deck.gl + MapLibre for the geo approach view | Thousands of moving sprites at 60 fps |
| Twin core + simulator | Rust (tokio, ECS), compiled to WASM for the browser | Speed + determinism + one codebase for live, ghost and browser |
| Optimiser | Python + Google OR-Tools CP-SAT; SciPy `linear_sum_assignment` | Best-in-class open solvers |
| Parallel what-if | Ray | Hundreds of ghost runs in parallel |
| Event stream | Redpanda (Kafka API) | Low-latency log, simple ops |
| Hot state | Redis | Live twin state for fan-out |
| Database | PostgreSQL + TimescaleDB + PostGIS | Relational + time series + geo in one engine |
| Realtime | Go WebSocket fan-out | Many concurrent clients |
| ML | LightGBM, scikit-learn, ONNX Runtime, MLflow | Fast to train, fast to serve |
| LLM | Claude (Sonnet for explanations, Haiku for quick lookups) with tool calls | Grounded explanations; never decides |
| Auth | Keycloak (OIDC), RBAC per role and terminal | Self-hostable for port data sovereignty |
| Observability | OpenTelemetry, Prometheus, Grafana, Loki | Standard, self-hosted |
| Infra | Kubernetes (k3s at the edge, managed in the cloud), Terraform, Argo CD | Same deploy everywhere |

---

## 15. Integrations (Indian port ecosystem)
| System | Owner | Use |
|---|---|---|
| PCS1x | Indian Ports Association | Port-call, document and payment status |
| Sagar Setu (NLP-Marine) | MoPSW | Vessel and cargo clearances, maritime single window |
| ICEGATE | CBIC | Customs holds and clearance |
| FOIS | Indian Railways (CRIS) | Rake schedules and positions |
| Terminal TOS (Navis N4 etc.) | Terminal operator | Work queues in, moves out (EDI / API) |
| VTMS / AIS | Port / DG Shipping | Ship positions |
| IMD / INCOIS | Government of India | Weather, tide, sea state |
| DCSA standards | Industry | JIT port call, eBL APIs |
[ASSUMED] Integration access needs port-authority agreements; the pilot starts read-only.

---

## 16. Security, safety and compliance
- **OT/IT segmentation (IEC 62443):** crane PLCs and sensors sit in an OT zone. Sangam reads through a one-way data diode/gateway and **never writes to equipment**. Plans go to people and to the TOS, not to machinery.
- **ISPS Code:** access to the twin is role-based. Positions of security-sensitive assets are hidden from external portals.
- **CERT-In** directions: incident reporting within 6 hours, logs kept 180 days.
- **DPDP Act 2023:** driver data (location, hours) collected for a stated purpose, minimised, retained per policy, with consent and notice in Marathi/Hindi/English.
- **Human in the loop:** high-impact changes always need approval. Auto-apply is per decision class and off by default.
- **Safe failure:** if the Conductor or the stream fails, the twin goes read-only with a banner, the last approved plan stays in force, and manual mode works.
- **LLM safety:** read-only tools, a numeric verifier, prompt-injection-safe handling of free-text fields (driver notes treated as data).

---

## 17. NFRs: performance, scale, reliability
See §5.2 for the targets. How we meet them: Rust hot loop with no allocation per event; JSON-Patch deltas only; per-terminal partitioning; Ray autoscaling for ghost runs; Redis for read fan-out; Timescale continuous aggregates for KPIs; multi-AZ cloud DR plus an on-prem edge that keeps working if the WAN drops (sync later).

## 18. Observability and evaluation (how we know it's right)
1. **Golden scenarios:** fixed seeds with known-good plans; CI fails if KPIs regress beyond tolerance.
2. **Baseline A/B in the product:** every plan is shown against FCFS on the same seeds.
3. **Monte Carlo:** ≥ 30 seeds per claim; results reported as mean ± 95% CI.
4. **Shadow mode** (pilot): Sangam plans silently next to the real planners; we track agreement %, the outcome when they differed, and override reasons.
5. **Published benchmarks:** the twin, calibrated on history, must reproduce the port's own turnaround (e.g. JNPA 27.43 h FY26) within ±10% before we trust its deltas.
6. **Tracing:** every decision traced from event → forecast → solve → card → response → outcome.

## 19. Deployment topology
```mermaid
flowchart LR
    subgraph Port["Port edge (on-prem, k3s, 3 nodes)"]
        A1["Ingestion adapters"] --> A2[("Redpanda")] --> A3["Twin core"]
        A3 --> A4["Conductor + ghost workers"]
        A3 --> A5["Realtime fan-out"]
        A6[("Postgres/Timescale replica")]
    end
    subgraph Cloud["Cloud (India region, managed k8s)"]
        B1["Analytics + ML training"]
        B2[("Postgres primary + backups")]
        B3["Shipper portal + copilot"]
        B4["DR twin (warm standby)"]
    end
    OT["OT zone<br/>cranes · sensors"] -- one-way gateway --> A1
    A2 <-- replicate --> Cloud
    A5 --> CR["Control room"]
    B3 --> EXT["Shippers / CHAs"]
```
Edge for latency and data sovereignty; cloud for heavy analytics, the external portal and DR.

## 20. Business model and impact
- **Model:** SaaS per berth per month + a one-time integration fee; a free "shadow mode" pilot to prove value first.
- **Buyers:** port authorities (JNPA/VPPL for Vadhavan), terminal operators, and private and state ports in Maharashtra and Gujarat.
- **Impact we will measure (targets, not claims):** ship turnaround, anchorage waiting, crane idle %, truck idle %, rake on-time %, yard dwell, fuel and CO₂ per move. Each is reported against the FCFS baseline and against the port's own history.
- **Local impact:** better use of Vadhavan's capacity, fewer idle-engine emissions in Palghar, faster cargo for regional exporters, and jobs for skilled operators (Sangam augments planners; it doesn't replace them).

## 21. Roadmap
| Stage | When | What |
|---|---|---|
| Prototype | Dec 2026 | Simulated port twin, Conductor, ghost proof, what-if, tracking, alerts |
| Finale build | 26 Dec 2026 | Whatever the new PS asks, on the same engine |
| Shadow pilot | Q1–Q2 2027 | One terminal, read-only AIS + TOS EDI, shadow plans, agreement tracking |
| Live pilot | H2 2027 | Approvals live for berth + truck decisions, driver app |
| Platform | 2028–2030 | Multi-terminal twin, rail/road, predictive maintenance; Vadhavan phase 1 (2029–30) ready |

## 22. Risks and mitigations
| Risk | Mitigation |
|---|---|
| Data access from TOS/PCS takes long | Start read-only with AIS + EDI files; simulated mode is still useful for planning and training |
| Planners don't trust the engine | Shadow mode first; every card explains itself; override always available |
| Model error in the twin | Calibrate on history (§18.5); show CIs; don't recommend below a confidence floor |
| OT security | One-way gateway; never write to equipment |
| Alert fatigue | Threshold on minutes saved; batch low-value changes |
| Vendor lock-in | Open standards (EDIFACT, DCSA), self-hostable stack |
| Local opposition to Vadhavan | Product works for any port (JNPA, Mumbai, Gujarat ports); the impact story includes emissions and local jobs |

## 23. Glossary
**AIS** automatic identification system (ship positions) · **BAP** berth allocation problem · **QCASP** quay crane assignment and scheduling problem · **STS** ship-to-shore crane · **TOS** terminal operating system · **TEU** twenty-foot equivalent unit · **B/L** bill of lading · **Rake** a freight train set · **FOIS** freight operations information system · **CPPI** World Bank Container Port Performance Index · **DES** discrete-event simulation · **MPC** model predictive control (rolling horizon) · **FCFS** first come, first served · **Shuffle** re-handling a container to reach one below it · **Pre-staging** positioning trucks, drivers and slots before a ship's berth window.

## 24. Sources
1. Lok Sabha Unstarred Q.3331 / PIB, "Turnaround time of ships", 7 Aug 2026. https://www.pib.gov.in/PressReleasePage.aspx?PRID=2296102
2. NLDS, FY2025-26 analytics report. https://nldsl.in/pdf/ldb-analytics-ministry-report-fy2025-26.pdf
3. PIB, Vadhavan port (Maharashtra ports), 4 Aug 2026. https://www.pib.gov.in/PressReleasePage.aspx?PRID=2294245
4. BusinessLine, JNPA chair interview on Vadhvan, 28 Jan 2026. https://www.thehindubusinessline.com/economy/logistics/vadhvan-port-construction-to-begin-in-12-months-land-acquisition-to-cost-2000-crore-jnpa-chief/article70559950.ece
5. ETInfra, Vadhvan expressway contract (23.5M TEU), 28 Mar 2026. https://infra.economictimes.indiatimes.com/news/roads-highways/j-kumar-infraprojects-wins-2360-crore-contract-for-vadhvan-port-expressway/129857643
6. World Bank, CPPI 2020–2024. https://www.worldbank.org/en/topic/transport/publication/cppi-2024
7. PIB, PCS1x launch, 11 Dec 2018. https://pib.gov.in/PressReleaseIframePage.aspx?PRID=1555546
8. PIB, Sagar Setu go-live, 26 Jun 2025. https://www.pib.gov.in/PressReleasePage.aspx?PRID=2139903
9. PortXchange Rotterdam case study. https://port-xchange.com/case-studies/optimize-operations-and-reduce-port-delays/
10. Ding et al. 2023, Yangshan digital twin DSS. https://doi.org/10.1155/2023/6909801
11. Cahyono et al. 2019, IEEE T-ITS, MPA for integrated berth + QC allocation. https://doi.org/10.1109/tits.2019.2910283
12. Neugebauer, Heilig, Voß 2024, "Digital twins in the context of seaports and terminal facilities". https://doi.org/10.1007/s10696-023-09515-9
13. Navis N4 at APMT Mumbai (GTI). https://www.thescxchange.com/articles/4771-apm-terminals-mumbai-seeks-to-improve-efficiency-with-implementation-of-navis-n4
14. NavUtkarsh booklet, PS-02 pp. 6–8: `docs/research/NavUtkarsh_X_Leo_Hackathon_2026_Problem_Statements.pdf`
