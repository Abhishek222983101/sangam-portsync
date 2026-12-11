---
doc: system-architecture (PROTOTYPE: what we build for Round 1)
status: plan of record (v2, 11 Dec 2026): supersedes v1 (same day)
last_updated: 2026-12-11
---

# Sangam prototype: system architecture
> **The framing (owner, 11 Dec):** this is our **hackathon prototype**. It is *not* the whole product. It must (a) **work for real** on the core loop the booklet demands, and (b) **show the whole vision inside the product**, so a judge sees exactly what we will build next. Everything in `VISION-ARCHITECTURE.md` either **runs** here (on simulated data), is **shown** here as a designed, clearly labelled preview, or is **listed** in the in-app roadmap. Nothing pretends.
> **The look:** the **Bunker UI** (`~/bunker/apps/web`, the owner's own project), ported and re-skinned for a port: the same white and blue control-room style, Instrument Serif headlines, hairline frames, judge tour, decision anatomy and data tags. See `DESIGN-SYSTEM.md` and §7 (port inventory).

**Goal:** a premium, product-feeling web app on a public Vercel link where a judge can:
1. Land on a page that explains the whole idea in 20 seconds (Bunker-style hero + pipeline).
2. Take a **7-stop judge tour** that follows the booklet's flow exactly: Ship arrives → Dock → Crane → Vehicle → Driver → Warehouse → Rail/Road dispatch.
3. Watch the **live twin** run a simulated rush hour, **break a crane**, approve the re-plan.
4. Open any **Conductor decision** and see its inputs, options, choice, guardrails and proof.
5. Open **Proof** and see manual vs Conductor on 30 seeded days, with confidence intervals.
6. Open **Vision** and see the production architecture and every planned module, labelled "planned".

---

## 0. Scope matrix: prototype vs future scope (the heart of this doc)
Legend: **RUNS** = working on simulated data (tag `sim`) · **SHOWN** = a designed screen/section in the app with illustrative content, tagged `planned` · **ROADMAP** = text + diagram on `/vision` only.

| Booklet item (PS-02) | Prototype | Where | Future scope (VISION ref) |
|---|---|---|---|
| Digital twin that updates live | **RUNS** | `/twin` | Rust twin core fed by AIS/EDI/IoT (§8 M2) |
| "What if" testing | **RUNS** (6 injections, fork + compare) | `/twin` what-if bar, `/whatif` | Ray-parallel ghost runs (§8 M4) |
| A. Live ops dashboard + port health score + KPIs | **RUNS** | `/twin` stat strip + header chip | Same, on live data |
| B. Ship arrival tracking (priority, cargo, ETA) | **RUNS** | `/twin` ship strip, `/berths` | ML ETA with p10–p90 (§11): **SHOWN** as a planned ETA-confidence column |
| B. Berth status occupied/vacant/maintenance + auto dock allocation | **RUNS** | `/berths`, `/decisions` | CP-SAT berth plan (§10) |
| Crane assignment | **RUNS** | `/twin`, `/decisions` | QC scheduling per bay (§10) |
| C. Smart allocation of vehicle, driver, crane, dispatch time (all named factors) | **RUNS** (scored + Hungarian) | `/decisions` (options + guardrails) | Same, plus learned weights from overrides (§11) |
| D. Fleet registry, driver duty + trips, maintenance scheduling | **RUNS** | `/ops` → Fleet, Drivers, Cranes, Maintenance tabs | Telematics + predictive maintenance: **SHOWN** as a planned "fault risk" column |
| E. Container lifecycle board + tracking by ID / B/L / booking + yard location + reefer/IMDG condition | **RUNS** | `/containers` | Live EDI + reefer IoT |
| F. Yard/warehouse capacity early warning + rail/road dispatch plan | **RUNS** | `/ops` → Yard & dispatch tab | FOIS rake data, gate appointment system |
| G. Alerts: docking, gate passes, capacity | **RUNS** | header bell + `/ops` → Alerts tab | SMS/WhatsApp routing by role: **SHOWN** |
| G. Fuel, utilisation, trip analytics + AI insights | **RUNS** (fuel, CO₂, utilisation; insight sentences from numbers) | `/proof`, `/ops` | Copilot explanations (LLM): **SHOWN** as a planned panel on a decision |
| Measurable impact (turnaround, idle, occupancy, fuel) | **RUNS** (paired seeds, 95% CI) | `/proof` | Shadow-mode pilot metrics (§18) |
| Comparison with existing systems | **SHOWN** (real, sourced) | `/vision` → "How we're different" | — |
| Innovation: AI forecasting + predictive maintenance | **SHOWN** | `/vision` module cards + planned columns | §11 |
| Innovation: IoT sensors, GPS tracking | sim streams **RUN** | `/vision` integration map | §8 M1, §15 |
| Innovation: offline-capable tracking | **SHOWN** (driver app phone mock, Bunker `PhoneMock` pattern) | `/vision` | Driver PWA (FR-18) |
| Innovation: carbon monitoring | **RUNS** (CO₂ KPI) | `/twin`, `/proof` | Sustainability reports |
| Innovation: drone surveillance | **ROADMAP** | `/vision` | — |
| Innovation: blockchain docs + customs | **ROADMAP** (DCSA eBL + PCS1x/ICEGATE) | `/vision` | §8 M12 |
| Innovation: voice/chat assistant | **SHOWN** (planned panel) | `/decisions` side panel | §8 M11 |
| Integrations (PCS1x, Sagar Setu, ICEGATE, FOIS, TOS, AIS) | **SHOWN** (map with real names, all `planned`) | `/vision` | §15 |
| Production architecture (Rust/Go/Python, Redpanda, Postgres) | **SHOWN** (diagram) | `/vision`, `/how` | §7 |

**The rule for SHOWN items:** they sit in the same design language, carry a grey `planned` tag, and never display a number that looks measured.

---

## 1. Principles (hard rules for the build)
1. **Solvers decide, the UI explains.** All allocation is deterministic TypeScript in `src/engine/`. No LLM in the prototype.
2. **Same day, two policies.** Every impact number comes from running the **same seeded scenario** under `baseline` (manual FCFS) and `conductor`. No hard-coded percentages anywhere, landing page included: the landing reads the Proof result at build time from `data/proof/latest.json` (produced by `pnpm proof`).
3. **Deterministic.** Seeded PRNG; no `Math.random` / `Date.now` in `src/engine`.
4. **Engine off the main thread.** A Web Worker runs the sim; the UI gets ≤ 10 frames/s.
5. **One app, one deploy, no database, no env vars.** (D-01)
6. **Three data tags, always** (the Bunker "no fake data" rule, adapted): `sim` (computed by our simulator), `est.` (an estimate inside a decision), `planned` (future scope; illustrative). Every number and every SHOWN screen carries one.
7. **Two bright moments only:** the pipeline hero on `/` and the live twin on `/twin`. Everything else is quiet and exact.

---

## 2. Site map (Bunker structure → Sangam)
| Route | Bunker origin | Sangam page | Status |
|---|---|---|---|
| `/` | `(site)/page.tsx`: PipelineHero, UsedMarquee, LandingHero, sections, FAQ, FinalCta | **Landing.** Hero: "Every berth, crane and truck. One live plan." Pipeline: inputs (ship, crane, truck, rail, container, weather) → **Sense** → query card ("Where should MSC ANNA berth?" → result chips "B3 · ready in 0 min · saves 6 min est.") → **Act** → outputs (berth, crane, truck, rake). Then: what we use (marquee) · the 7-step flow (JudgePath) · Why now (Lok Sabha turnaround + PIB Vadhavan, quoted exactly) · the one rule ("Solvers decide. The operator has the last word.") · Proof strip (from `latest.json`, tag `sim`) · Prototype vs production · FAQ · final CTA | RUNS |
| `/twin` | `(site)/live` (header + stat strip + dark map panel) | **Live twin.** Page header, stat strip (health, turnaround, waiting ships, crane idle), the twin canvas in the dark CornerFrame panel, a what-if bar under it, the Conductor queue on the right, the ship strip below | RUNS |
| `/decisions` | `(site)/decisions` (list + 5-panel anatomy) | **Conductor decisions.** Left: list with tabs All / Needs approval / Auto / Overridden. Right: **1 Inputs** (ship, ETA, draft, priority, crane availability, yard distance…) → **2 Options** (each berth/truck option with score bar; rejected ones show why) → **3 Choice** (+ reason sentence) → **4 Guardrails** (draft fit ✓, maintenance excluded ✓, no crane crossing ✓, driver hours ✓, fuel reserve ✓) → **5 Proof** (ghost-run minutes saved, est., seed). "Explain in plain words" side panel = **SHOWN** (planned copilot) | RUNS (+ one SHOWN panel) |
| `/whatif` | `(site)/drill` | **What-if lab.** The 6 injections as cards with a one-line description; run one → keep vs re-plan comparison (two mini twins + KPI deltas) → "Apply to live twin" | RUNS |
| `/proof` | `(site)/proofs` (ProofWall) | **Proof.** Headline sentence, CI rows per KPI, ghost twins (seed 1, manual vs Conductor in sync), seeds selector (10/30/100), method box ("paired seeds, t-interval, what baseline means") | RUNS |
| `/berths` | `(site)/fleet` table style | **Berths.** Berth board (6 rows: status, ship, cranes, window, progress) + Gantt strip (manual vs Conductor, seed 1) | RUNS (Gantt = stretch) |
| `/ops` | `(site)/books` + `fleet` tables, kit `Tabs` | **Operations.** Tabs: Fleet (trucks) · Drivers · Cranes · Maintenance · Yard & dispatch · Alerts. Planned columns: "fault risk 24 h", "ETA p90" (grey, `planned`) | RUNS (+ SHOWN columns) |
| `/containers` | `(site)/check` (search field that accepts messy input) | **Track a box.** One field: container no., B/L or booking (normalises, ISO 6346 check); lifecycle board; container card with history | RUNS |
| `/vision` | `(site)/how` + sponsor pages | **Future scope.** Production architecture diagram · 12 modules as cards (RUNS / SHOWN / ROADMAP tag each) · integration map (AIS, PCS1x, Sagar Setu, ICEGATE, FOIS, TOS, IoT) · driver app phone mock (planned) · comparison table (Navis N4, PCS1x/Sagar Setu, PortXchange, research twins) · roadmap timeline (prototype → finale → shadow pilot → live pilot → Vadhavan 2029–30) | SHOWN |
| `/how` | `(site)/how` Explainer | **How it works.** The twin (DES), the Conductor (berth score, Hungarian, pre-staging, rolling horizon), the proof method, with small inline diagrams | RUNS (static content) |
| Header | `SiteHeader` + `ThreatChip` | Nav: Twin · Decisions · What-if · Proof · Ops · More (Berths, Containers, How, Vision). Right: **health chip** ("Health 82", colour by band, from the running sim) + primary "Start the judge tour" | RUNS |
| Tour | `TourBar` + `tour.ts`, `PageGuide` + `guides` | **Judge tour, 7 stops = the booklet flow:** ① Ship arrives (`/twin`, ship strip highlighted) ② Dock allocation (`/decisions?kind=berth`) ③ Crane assignment (`/decisions?kind=crane`) ④ Vehicle allocation + ⑤ Driver assignment (`/decisions?kind=truck_batch`, guardrails panel) ⑥ Warehouse (`/ops?tab=yard`) ⑦ Rail/road dispatch (`/ops?tab=yard#rakes`) → finish on `/proof`. Each page has a "How this page works" guide sheet | RUNS |
| Footer | `SiteFooter` | Columns: Product · Prove it · Future scope · Elsewhere; bottom line "Simulated port data. Decisions are recommendations; operators approve." | RUNS |

**One running sim for the whole site:** the worker lives in a root client provider (`SimProvider`) in `app/(site)/layout.tsx`, so moving between pages doesn't reset the port, and the header health chip is always live.

---

## 3. Architecture
```mermaid
flowchart TB
    subgraph Site["Next.js 16 app (Bunker shell, ported)"]
        subgraph Shell["(site)/layout.tsx"]
            HDR["SiteHeader + HealthChip"]
            TOUR["TourBar · PageGuide"]
            PROV["SimProvider (client)<br/>owns the Worker + zustand store"]
            FTR["SiteFooter"]
        end
        subgraph Pages
            LAND["/  landing<br/>PipelineHero · sections · Proof strip"]
            TWIN["/twin  TwinCanvas · StatStrip · WhatIfBar · ConductorQueue · ShipStrip"]
            DEC["/decisions  list + 5-panel anatomy"]
            WIF["/whatif  injection cards + compare"]
            PRF["/proof  CI rows · GhostTwins"]
            OPS["/ops  tabs: fleet · drivers · cranes · maintenance · yard & dispatch · alerts"]
            BER["/berths  board + Gantt"]
            CON["/containers  search + lifecycle"]
            VIS["/vision  architecture · modules · integrations · roadmap (planned)"]
            HOW["/how  explainer"]
        end
    end
    subgraph Worker["Web Worker: sim.worker.ts"]
        RUN["runner.ts: play/pause/speed, frames ≤ 10/s"]
        ENG["src/engine (pure TS)<br/>rng · queue · world · sim · policy/{baseline,conductor}<br/>assign/hungarian · score · kpi · inject · fork · proof · decisions · iso6346"]
    end
    subgraph Data["data/ (JSON in git)"]
        SC["scenarios/goes-rush.json"]
        LY["layout/port-layout.json"]
        PJ["proof/latest.json (from pnpm proof)"]
        CT["content/*.ts: landing copy, tour, guides, vision modules, FAQ, sources"]
    end
    PROV <-->|postMessage| RUN --> ENG
    ENG --> SC & LY
    LAND --> PJ
    VIS & LAND & HOW --> CT
    PROV --> HDR & TWIN & DEC & WIF & PRF & OPS & BER & CON
```

### 3.1 Engine (unchanged from v1; the hard part)
- **Simulation loop:** ShipArrive → allocateBerth → BerthStart → splitCranes → CraneMove (one TruckJob per move) → assignTrucks (batch every 15 sim-s) → TruckTrip → YardStack → dispatch (rake slot or gate) → ShipDepart. Cranes wait without a truck (that's where idle comes from). Binary-heap queue keyed `(t, seq)`.
- **Policies:**

| Decision | `baseline` (manual today) | `conductor` |
|---|---|---|
| Berth | FCFS → first free berth that fits | Score (wait, priority, length/draft fit, cranes available, yard proximity); maintenance + draft are hard rules |
| Crane split | Equal split of home cranes | ∝ remaining moves; lend idle cranes ±1 berth, no crossing |
| Truck + driver | Nearest free truck, any free driver | Hungarian min-cost (travel, fuel, health, duty, priority, yard pressure); +∞ when infeasible |
| Pre-staging | None | Reserve trucks/drivers to arrive at `berthStart − lead` |
| Yard slot | First block with space | Right zone (reefer/IMDG), nearest, penalise > 85% |
| Dispatch | Rakes in yard-arrival order | Fill by destination + cut-off |
| Disruption | Carry on | Fork: keep vs re-plan → card |

- **What-if:** inject → `structuredClone` the world → branch K (keep) and branch R (re-plan) over a 60-min horizon with the same RNG substreams → compare → approve/override.
- **Proof:** N seeds × 2 policies headless → paired differences → mean, std, 95% t-CI. `pnpm proof` (a Node script using the same engine) writes `data/proof/latest.json` for the landing page.

### 3.2 Worker protocol (`src/worker/protocol.ts`, zod both ways)
UI → W: `init{scenarioId, seed, policy}` · `control{play|pause|step|reset, speed}` · `inject{WhatIf}` · `decide{id, approve|override, reason}` · `proof{seeds}` · `query{container|entity, ref}`.
W → UI: `frame` (typed arrays for trucks; small objects for ships/cranes/berths/yard/rakes; KPIs) · `decision` · `alert` · `whatif{keep, replan, decisionId}` · `proof{progress|result}` · `done`.

### 3.3 Decision record → the 5-panel anatomy (Bunker `/decisions`)
```ts
Decision {
  id: "D-0142"; t: number; kind: "berth"|"crane"|"truck_batch"|"yard"|"dispatch"|"replan";
  subject: "MSC ANNA";
  inputs: {label: string; value: string; unit?: string}[];                       // panel 1
  options: {label: string; score: number; feasible: boolean; why?: string}[];   // panel 2 (chosen first)
  choice: {label: string; reason: string};                                      // panel 3
  guardrails: {rule: string; passed: boolean; note?: string}[];                 // panel 4
  proof: {minutesSaved: number; estimate: true; horizonMin: number; seed: number}; // panel 5
  status: "auto"|"pending"|"approved"|"overridden"; overrideReason?: string;
}
```
`reason` comes from templates per kind (no LLM). Cards are `pending` for re-plans and for berth decisions with minutesSaved ≥ 3; the rest are `auto`.

### 3.4 Types (`src/engine/types.ts`)
Scenario · Ship · Berth · Crane · Truck · Driver · Container (ISO 6346 id, B/L, booking, reefer setpoint/temp, IMDG class, history) · YardBlock · Rake · Decision · Alert · KpiSummary {turnaroundMin, anchorageWaitMin, berthOccupancyPct, craneIdlePct, truckIdlePct, yardFillPct, rakeOnTimePct, fuelL, co2Kg, health} · ProofResult {seeds, kpis: {baseline, conductor, diff: {mean, std, ci95}}}. Same fields as v1; scenario parameters are in `data/scenarios/goes-rush.json` (36–40 ships / 4 h, 6 berths with B6 under maintenance, 18 cranes, 60 trucks, 72 drivers, 8 yard blocks with Y7 reefer + Y8 IMDG, rakes every 40 min × 90 TEU).

### 3.5 Twin rendering (`TwinCanvas.tsx`) in the Bunker dark map panel
The twin sits inside Bunker's dark `CornerFrame` panel (as `/live`'s economy map does): near-black background, hairline grid, blue = Conductor/ours, green = good flow, amber = waiting, red = fault. Layers: water band with the approach lane and anchorage → quay line with berth codes → cranes (gantry glyphs) → yard blocks with fill bars → lanes → trucks (dots, interpolated) → rail siding + rake fill → gate. A legend row on top (like `/live`: "○ Ship ○ Crane ○ Truck ○ Rake · ● loaded ● empty ● waiting") and a mono label top-right `[ port twin · simulated ]`. A ring pulse in brand blue for 600 ms when a Conductor decision touches an entity. Pause control + a text equivalent (the ship strip and stat strip).

---

## 4. Stack (prototype; pinned to what Bunker already runs)
| Need | Choice |
|---|---|
| App | Next.js 16.5, React 19.3, TypeScript strict, App Router with an `(site)` group (as Bunker) |
| Styling | Tailwind v4 + `tw-animate-css`; Bunker `globals.css` tokens (§ DESIGN-SYSTEM) |
| Primitives | `@base-ui/react` + shadcn-style `components/ui` (accordion, sheet, tooltip, button, badge, marquee, number-ticker, grid-pattern, DotGrid, CornerFrame), ported from Bunker |
| Motion | `motion` 15 (pipeline hero, reveal) |
| Numbers | `@number-flow/react` via Bunker's `number-ticker` |
| Utils | `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`, `sonner` |
| State | `zustand` (new) |
| Validation | `zod` (new) |
| Fonts | Allo (local woff2, SIL OFL, copied with its licence), Instrument Serif, IBM Plex Mono |
| Tests | Vitest (engine), Playwright via `tools/shoot.mjs` |
| Deploy | Vercel |
**Not ported** (Bunker-only): Hedera/x402/ENS/Bloxchain packages, `fumadocs`, `d3-force`, `qrcode`/`jsqr`/`bc-ur`, `@noble/*`, MCP. The prototype has no server routes.

---

## 5. Repo layout
```
navutkarsh-2026/
├─ AGENTS.md · CLAUDE.md · README.md · package.json · next.config.ts · tsconfig.json
├─ docs/  (notebook)                     ├─ tools/ shoot.mjs · check-docs.mjs · proof.mts
├─ data/ scenarios/goes-rush.json · layout/port-layout.json · proof/latest.json
├─ src/
│  ├─ app/ layout.tsx (fonts) · globals.css · fonts/AlloVariable.woff2 + Allo-OFL.txt
│  │      (site)/layout.tsx · page.tsx · twin/ · decisions/ · whatif/ · proof/ · berths/ · ops/ · containers/ · vision/ · how/
│  ├─ components/
│  │   ui/        ← ported from Bunker (accordion, sheet, tooltip, button, badge, marquee, number-ticker, grid-pattern, DotGrid, CornerFrame)
│  │   kit/       ← ported (Section, PageHeader, H2, Panel, btn, LinkButton, DataTag→{sim,est,planned}, Stat, EmptyState, ErrorState, Skeleton, Tabs)
│  │   landing/   ← ported + rewritten copy (PipelineHero, pipeline-hero, Frame, Reveal, LandingSections, JudgePath, Diagram)
│  │   site/      ← ported (SiteHeader, SiteFooter, Mark → Sangam mark, HealthChip ← ThreatChip)
│  │   guide/     ← ported (TourBar, PageGuide, tour.ts with the 7 stops)
│  │   vis/       ← ported from components/check/vis.tsx (Flow, Node, Chip, Frame, Arrow, Head)
│  │   twin/ TwinCanvas · GhostTwins · Legend       conductor/ DecisionList · DecisionAnatomy · ConductorQueue
│  │   whatif/ InjectionCard · CompareView           proof/ CiRow · ProofHeadline · MethodBox
│  │   ops/ FleetTable · DriverTable · CraneTable · MaintenanceTable · YardDispatch · AlertsList
│  │   containers/ SearchBox · Lifecycle · ContainerCard      vision/ ArchDiagram · ModuleCard · IntegrationMap · DriverPhone · Roadmap · Compare
│  ├─ content/ landing.ts · tour.ts · guides.ts · vision.ts · faq.ts · sources.ts
│  ├─ engine/ (pure, tested)   worker/ (protocol, runner, sim.worker)   lib/ store.ts · utils.ts (cn) · format.ts
└─ tests/ rng · queue · hungarian · iso6346 · sim · policy · whatif · proof
```

---

## 6. Performance budgets
| Metric | Budget |
|---|---|
| Landing first-load JS | ≤ 220 KB gz (pipeline hero is the heaviest piece; lazy-load below the fold) |
| One GOES rush run headless | ≤ 50 ms Node |
| Proof 30 seeds × 2 | ≤ 3 s in the worker |
| Twin | 60 fps at 15× with 60 trucks |
| What-if compare | ≤ 500 ms |
| Lighthouse desktop | Perf ≥ 90, A11y ≥ 95 |

## 7. Port inventory: what we take from Bunker (owner's own repo; D-08)
| From `~/bunker/apps/web/` | To | Change |
|---|---|---|
| `app/globals.css`, `app/fonts/*`, `app/layout.tsx` font setup | same paths | Keep tokens as-is (blue brand). Add twin colours (§ DESIGN-SYSTEM §2) |
| `components/ui/*` (accordion, sheet, tooltip, button, badge, marquee, number-ticker, grid-pattern, DotGrid, CornerFrame, animated-grid-pattern) | `components/ui/` | None beyond imports |
| `components/kit/index.tsx` | `components/kit/` | `DataTag` kinds → `sim` / `est` / `planned`; drop `Hash`, `proofKind`; `ago` from our format.ts |
| `components/landing/{Frame,Reveal,Diagram,JudgePath,LandingSections,LandingHero,PipelineHero,pipeline-hero}.tsx` | `components/landing/` | All copy rewritten for ports; pipeline nodes/icons → Ship, Anchor, Container, Truck, TrainFront, CloudSun (lucide); query presets → port questions; keep the 21st attribution comment in `pipeline-hero.tsx` |
| `components/site/{SiteHeader,SiteFooter,Mark,ThreatChip,headerNav}` | `components/site/` | Nav + HealthChip + Sangam wordmark |
| `components/guide/{TourBar,PageGuide,tour}` + `content/guides` | `components/guide/`, `content/` | 7 port stops; guide text per page |
| `components/check/vis.tsx` | `components/vis/` | None |
| `components/decisions/DecisionsClient.tsx` (layout pattern) | `components/conductor/` | Rewritten against our `Decision` shape |
| `components/live/LiveClient.tsx` (layout pattern) | `app/(site)/twin/` | Map → TwinCanvas |
| `components/proofs/ProofWall.tsx` (layout pattern) | `components/proof/` | Rewritten for CI rows |
| `components/ceremony/PhoneMock.tsx` + css | `components/vision/DriverPhone.tsx` | Driver "next job" screen, tagged planned |
| `components/how/Explainer.tsx` | `app/(site)/how/` | Port content |
Not copied: anything under `packages/`, `contracts/`, `crates/`, sponsor pages, the ceremony/key flows, docs (fumadocs).

## 8. Security and safety
No secrets, no server routes, no env. Scenario files and worker messages validated with zod. External links (sources) open with `rel="noopener"`. Footer disclaimer as in §2.

## 9. Deliberately not built (lives on `/vision` + `VISION-ARCHITECTURE.md`)
Rust/WASM twin core, OR-Tools CP-SAT, Python/Go services, Redpanda, Postgres/Timescale, real AIS/EDI/IoT adapters, ML forecasts, LLM copilot, auth/RBAC, driver PWA, multi-terminal, ledger documents, drones.
