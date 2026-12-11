---
doc: build-plan (PROTOTYPE)
status: live checklist, v2 (Bunker UI, two lanes): supersedes v1
last_updated: 2026-12-11
---

# Sangam prototype: build plan
**Status 11 Dec 2026: all phases built and live at https://sangam-portsync.vercel.app. Deviations from the plan (honest list):**
- Repo layout is root-level (`app/ components/ engine/ worker/ ...`), not `src/` (D-12).
- Berth timeline (Gantt) was the stretch goal: **not built**. `/berths` is the board only.
- What-if compare shows KPI deltas and a ship-minutes headline, **not** two mini twins. (Two replay twins are on `/proof`.)
- Pipeline hero has 5 inputs and 4 outputs (fixed by the 21st component's path layout), not 6.
- Deep links to a non-twin page pre-run the first simulated hour so the page has content.
- 21st.dev: the pipeline hero (via Bunker) plus segmented-control and records-table patterns, rewritten to our tokens. The other fetched components were not a fit.
**Target:** the prototype in `SYSTEM-ARCHITECTURE.md` (v2) live on Vercel, frozen at **21:45 IST, 11 Dec**, so the PPT screenshots and the video can be made before the 23:59 deadline.
**What "done" means:** a judge can take the 7-stop tour, watch the twin, break a crane and approve the re-plan, open any decision's 5 panels, see Proof with CIs, and read the future scope on `/vision`. Every number is tagged `sim`, `est.` or `planned`.
**Read first:** `SYSTEM-ARCHITECTURE.md` §0 (scope matrix), §2 (site map), §7 (port inventory); `DESIGN-SYSTEM.md` §0–§1.

## How we run it: two lanes in parallel
| Lane | Who | Paths it may touch | Phases |
|---|---|---|---|
| **A: Engine** | Agent session 1 (Sonnet; Opus reviews A2) | `src/engine/**`, `src/worker/**`, `data/scenarios/**`, `data/layout/**`, `data/proof/**`, `tests/**`, `tools/proof.mts` | A1 → A2 → A3 |
| **B: Shell + static pages** | Agent session 2 (Sonnet) | `src/app/**` (except page logic that needs the engine), `src/components/{ui,kit,landing,site,guide,vis,vision}/**`, `src/content/**`, `public/**` | B1 → B2 → B3 |
| **Merge** | One session after A3 + B2 | everything | M1 → M5 |
Lane rules: only the **main session** installs dependencies and runs git (P0 does all installs up front). Lanes never edit each other's paths. If lane B needs a type, it imports from `src/engine/types.ts` (written in P0, read-only after).
Token rules: `/model sonnet`; `rg`/`graft ask` before reading; Context7 for library APIs; screenshots only of changed routes via `node tools/shoot.mjs docs/screens/<phase> <routes> light`.

```mermaid
flowchart LR
    P0["P0 Scaffold + port Bunker shell<br/>25 min (main)"] --> A1 & B1
    subgraph LaneA["Lane A: engine"]
        A1["A1 Sim engine<br/>45 min ★★★★★"] --> A2["A2 Conductor + baseline<br/>35 min ★★★★★"] --> A3["A3 Worker, what-if, proof, pnpm proof<br/>30 min ★★★★☆"]
    end
    subgraph LaneB["Lane B: shell + content"]
        B1["B1 Landing (ported, new copy)<br/>40 min ★★★☆☆"] --> B2["B2 Vision + How + tour/guides<br/>40 min ★★★☆☆"] --> B3["B3 Page frames for app routes<br/>20 min ★★☆☆☆"]
    end
    A3 & B3 --> M1["M1 Twin page<br/>35 min ★★★★☆"] --> M2["M2 Decisions + What-if<br/>30 min ★★★★☆"] --> M3["M3 Proof + Ops + Containers + Berths<br/>35 min ★★★☆☆"] --> M4["M4 Tour wiring + polish<br/>15 min ★★☆☆☆"] --> M5["M5 Deploy + freeze shots<br/>15 min ★☆☆☆☆"]
```
**Clock (if P0 starts 17:50):** lanes run 18:15–20:05 → merge 20:05–21:35 → deploy 21:35–21:50.

## Cut lines (decide at 20:30)
| Behind by | Cut, in this order |
|---|---|
| 15 min | `/berths` Gantt; `/how` becomes a section on `/vision` |
| 30 min | `/berths` folds into `/ops` as a tab; Proof seeds fixed at 30 |
| 45 min | `/whatif` page dropped (the what-if bar on `/twin` stays); Ops tabs: Fleet, Yard & dispatch, Alerts only |
| 60 min | Tour = 4 stops (twin → decisions → proof → vision) |
**Never cut:** the twin, crane-fault what-if + approve, the decision anatomy, Proof, `/vision`, the landing hero.

## Difficulty ranking
① A1 sim engine ★★★★★ · ② A2 Conductor ★★★★★ · ③ A3 what-if + proof ★★★★☆ · ④ M1 twin ★★★★☆ · ⑤ M2 decisions ★★★★☆ · ⑥ B1 landing port ★★★☆☆ · ⑦ B2 vision ★★★☆☆ · ⑧ M3 ★★★☆☆ · ⑨ rest ★★☆☆☆.

---

## P0: Scaffold + port the Bunker shell (25 min, main session) ★★☆☆☆
- [x] 0.1 In `~/navutkarsh-2026`: `pnpm create next-app@latest web-tmp --ts --tailwind --app --src-dir --eslint --import-alias "@/*" --use-pnpm`, then move it to the root (keep `docs/ tools/ .claude/ graft/`). Pin `next` and `react` to Bunker's versions (Next 16.5.0, React 19.3.1). TS strict.
- [x] 0.2 Install **everything both lanes need now**: `@base-ui/react class-variance-authority clsx tailwind-merge tw-animate-css motion lucide-react sonner @number-flow/react zustand zod` · dev `vitest @playwright/test tsx`. Check the versions Bunker uses (`~/bunker/apps/web/package.json`) and match them.
- [x] 0.3 Copy from `~/bunker/apps/web` per SYSTEM-ARCHITECTURE §7: `app/globals.css`, `app/fonts/` (with `Allo-OFL.txt`), the font block of `app/layout.tsx`, `components/ui/*` (listed), `components/kit/index.tsx`, `components/landing/{Frame,Reveal,Diagram}.tsx`, `components/check/vis.tsx` → `components/vis/`, `lib/utils.ts`. Fix imports; delete Bunker-only imports (`@/lib/ui/live` → a stub in `lib/format.ts` with `ago()`).
- [x] 0.4 `src/engine/types.ts`: all types from SYSTEM-ARCHITECTURE §3.3–3.4 (the contract both lanes share). `src/lib/store.ts`: zustand store shape (frame, decisions, alerts, proof, status) with no logic yet.
- [x] 0.45 Security baseline: `next.config.ts` headers (CSP with `worker-src 'self' blob:`, frame-ancestors 'none', nosniff, Referrer-Policy, Permissions-Policy); `src/lib/params.ts` zod parsers for every URL param (seed, kind, tab, id, q) with clamps; `CREDITS.md` (Allo OFL, 21st authors from Bunker COMPONENTS §4); run `supply-chain-risk-auditor` on the dependency list.
- [x] 0.5 `app/(site)/layout.tsx` with placeholder header/footer; empty route folders from the site map; `pnpm build` green. Vitest config. `.gitignore`. First commit (owner's identity rules). `graft build .`
**Accept:** `pnpm dev` renders a blank `(site)` page in Bunker fonts and colours; build green; both lanes can start.

## Lane A: engine

### A1: Simulation engine (45 min) ★★★★★
- [x] A1.1 `rng.ts` (mulberry32, uniform, normal, lognormal, exponential, pick, `substream(name)`) + tests (determinism, substreams differ).
- [x] A1.2 `queue.ts` binary heap `(t, seq)` + tests (10k ordered pops; ties FIFO).
- [x] A1.3 `iso6346.ts` (check digit, makeId, isValid) + tests (`CSQU3054383` valid).
- [x] A1.4 `data/layout/port-layout.json` (1200×720 logical: water band, approach lane, anchorage, quay with B1–B6, 3 cranes/berth, Y1–Y8 in two rows with Y7 reefer + Y8 IMDG, lane graph, gate right, rail siding bottom, CFS bottom-right) + a precomputed quay-point↔block travel table.
- [x] A1.5 `data/scenarios/goes-rush.json` + zod schema: 4 h; 36–40 Poisson arrivals (mean gap ≈ 6 min, 3 surges); 24–48 moves/ship (60% discharge); priority 1–3; some ships too deep for B1/B2; 0–8 reefers, 0–3 IMDG; crane cycle lognormal mean 25 s cv 0.25; 60 trucks; 72 drivers in 3 shifts (change at 2 h); fuel 35–100%; health 0.6–1.0; B6 maintenance; rakes every 40 min × 90 TEU.
- [x] A1.6 `world.ts` `createWorld(scenario, seed)`: stable ids, valid container ids (owners TCLU/MSCU/CMAU/HLXU), B/L `MAA…`, booking `BKG…`.
- [x] A1.7 `sim.ts` `step/run` with policy hooks (`allocateBerth`, `splitCranes`, `assignTrucks`, `pickYardSlot`, `planDispatch`, `onDisruption`); fuel burn, refuel below a 15% reserve, driver hours + shift change, crane `waiting_truck` time counted as idle; alerts (yard 80/85/90, over window, rake at risk T−15, crane fault).
- [x] A1.8 `kpi.ts` (KpiSummary + health score, weights exported for the tooltip).
- [x] A1.9 `sim.test.ts`: completes; conservation (discharged = in_yard + dispatched); determinism (same seed → deep-equal KPIs); runtime logged (assert ≤ 150 ms).
**Accept:** tests green; seed-1 baseline KPIs recorded in CURRENT-STATE.

### A2: Conductor + baseline (35 min) ★★★★★ (Opus reviews at the end)
- [x] A2.1 `assign/hungarian.ts` (rectangular, Infinity = infeasible) + tests (3×3, 4×4 known optima; 3×5; infeasible row).
- [x] A2.2 `policy/baseline.ts`: the manual rules, each commented "what a busy planner does by hand".
- [x] A2.3 `score.ts`: `berthScore` + `truckCost` with one exported `WEIGHTS` object (units documented); infeasible = Infinity (fuel < reserve, driver > 8 h or on break, IMDG without hazmat).
- [x] A2.4 `policy/conductor.ts`: scored berths, proportional crane split + lending (no crossing), Hungarian batches every 15 sim-s, pre-staging at `berthStart − lead`, zone-aware yard slots, rake fill by destination + cut-off, `replan()`.
- [x] A2.5 `decisions.ts`: build the full `Decision` (inputs, options with scores + infeasible reasons, choice + template reason, guardrails list, proof est.); pending vs auto per SYSTEM-ARCHITECTURE §3.3.
- [x] A2.6 `policy.test.ts`: never maintenance/draft violations, no crane crossing, no infeasible pair, conservation under both; **honesty:** over seeds 1–10 record conductor vs baseline means. If the conductor doesn't win, improve the conductor; never weaken the baseline.
**Accept:** tests green; seed 1–10 means for both policies recorded in CURRENT-STATE.

### A3: Worker, what-if, proof (30 min) ★★★★☆
- [x] A3.1 `worker/protocol.ts` (zod unions), `runner.ts` (speed × wall time, frames ≤ 10/s with typed arrays), `sim.worker.ts`.
- [x] A3.2 `inject.ts`: crane_fault, ship_delay, weather_stop, rake_delay, driver_shortage, surge. `fork.ts`: keep vs re-plan, 60-min horizon, same substreams.
- [x] A3.3 `proof.ts`: N seeds × 2 policies, paired diff, mean/std/95% t-CI, progress every 5 seeds.
- [x] A3.4 `tools/proof.mts` (`pnpm proof` → `data/proof/latest.json` with seeds, scenario, date, per-KPI stats). Run it once and commit the JSON.
- [x] A3.5 `whatif.test.ts` (no mutation of the live world; both branches deterministic) + `proof.test.ts` (stats on synthetic input).
**Accept:** `pnpm proof` prints the headline (turnaround Δ, crane idle Δ, CI). **Paste these numbers into CURRENT-STATE: they are the PPT `{{…}}` values.**

## Lane B: shell + content

### B1: Landing (40 min) ★★★☆☆
- [x] B1.1 Port `site/` (SiteHeader, SiteFooter, Mark, headerNav) with Sangam nav (Twin · Decisions · What-if · Proof · Ops · More ▾ Berths, Containers, How, Vision) and a `HealthChip` placeholder (reads the store; shows "Health —" until the sim runs).
- [x] B1.2 Port `PipelineHero` + `pipeline-hero.tsx`: left nodes Ship (AIS), Crane, Truck, Rail, Container, Weather → "Sense" pill → centre card with the query bar cycling 3 presets ("Where should MSC ANNA berth?" → chips "B3 · free now", "B1 · free in 7 min", "B2 · too shallow"; "Which truck takes TCLU 482193 0?"; "Will rake R-03 leave full?") → "Act" pill → right nodes Berth, Crane, Truck, Rake. Headline (Instrument Serif): **"Every berth, crane and truck. One live plan."** Sub: "Sangam is a live twin of a container port. It plans ships, cranes, trucks, drivers and trains together, and proves each plan against today's manual way before anyone acts on it." CTAs: **Start the judge tour** (primary) · Open the live twin.
- [x] B1.3 `LandingSections` rewritten: UsedMarquee ("What the prototype runs on": Discrete-event simulation, Hungarian assignment, Rolling-horizon re-planning, Paired-seed proof, Web Worker, Next.js 16 · and "Planned": OR-Tools CP-SAT, Rust twin core, Redpanda, TimescaleDB, AIS, PCS1x, Sagar Setu, FOIS, in a muted second style) · **WhyNow** (two quotes, exact, with links: Lok Sabha Q.3331 turnaround table line "All Major Ports 48.84 h; JNPA 27.43 h" and PIB Vadhavan "₹76,220 crore… 298 million metric tonnes per annum") · **JudgePath** ("Seven stops, one shipment": the booklet's 7 steps as the tour) · **OneRule** ("Solvers decide. Models predict. The operator has the last word." with 3 Check / X rows) · **Proof strip** (Stat × 4 from `data/proof/latest.json`, tag `sim`, link to /proof; until A3 lands, `EmptyState` "Proof runs at build") · **Prototype vs production** (two columns from the scope matrix) · **FAQ** (6: Is the data real? · What is a GOES port here? · Why not just use the terminal's TOS? · What does the operator still decide? · What's next after the hackathon? · Can it run at Vadhavan?) · **FinalCta**.
- [x] B1.4 Content in `src/content/landing.ts` and `faq.ts`, sources in `sources.ts` (the 11 refs from PITCH-PPT-CONTENT).
**Accept:** `/` at 1440 and 390 looks like Bunker's landing with port content; `charles-unslop` audit clean. Screenshot `docs/screens/b1/`.

### B2: Vision, How, tour and guides (40 min) ★★★☆☆
- [x] B2.1 `/vision`: PageHeader ("What we build next.") · **ArchDiagram** (the VISION §7.1 layered diagram drawn as an SVG/HTML diagram in the Bunker `vis` style: Experience → Gateway → Decision services → Twin & domain → Data → Ingestion) · **ModuleCard** grid for M1–M12, each tagged RUNS (blue `sim`), SHOWN or ROADMAP (`planned`) · **IntegrationMap** (AIS/VTMS, TOS EDI, IoT, PCS1x, Sagar Setu, ICEGATE, FOIS, IMD; all `planned`) · **DriverPhone** (PhoneMock: "Next job: TCLU 482193 0 · B3 → Y7 · 420 m · reefer, plug in" + offline badge; `planned`) · **Compare** table (the 4 rows from PPT slide 4, with source links) · **Roadmap** (5 stages from VISION §21).
- [x] B2.2 `/how`: four Explainer blocks: the twin (DES) · the Conductor (berth score, Hungarian, pre-staging, rolling horizon) · Proof (paired seeds, CI) · safety (human in the loop, guardrails, never writes to equipment). Small inline diagrams with `vis` parts.
- [x] B2.3 Port `guide/` (TourBar, PageGuide, tour.ts): the 7 stops from SYSTEM-ARCHITECTURE §2, query params for deep links (`/decisions?kind=berth`, `/ops?tab=yard`); `content/guides.ts` with "How this page works" for every route.
**Accept:** `/vision` and `/how` render at 1440/390; the tour bar steps through all routes (pages may be frames until merge).

### B3: Page frames for app routes (20 min) ★★☆☆☆
- [x] B3.1 For `/twin`, `/decisions`, `/whatif`, `/proof`, `/ops`, `/berths`, `/containers`: PageHeader (eyebrow + Instrument Serif title + one sentence) + the empty layout grid with `Skeleton`s where data goes, following the Bunker page they map to (SYSTEM-ARCHITECTURE §2). Titles: Twin "The port, live." · Decisions "Why every move was made." · What-if "Break something." · Proof "Don't trust the demo. Trust the test." · Ops "Fleet, drivers, yard and trains." · Berths "Six berths, one plan." · Containers "Where is my box?"
**Accept:** every route renders its frame; the tour moves through them; build green.

## Merge (main session, after A3 + B3)

### M1: Twin page (35 min) ★★★★☆
- [x] M1.1 `SimProvider` in `(site)/layout.tsx`: starts the worker once, holds the store, exposes `useSim()`; HealthChip goes live.
- [x] M1.2 `TwinCanvas` in the dark CornerFrame panel (SYSTEM-ARCHITECTURE §3.5): layers, interpolation, ring pulse, legend, `[ port twin · simulated ]` label, hover tooltip, click → entity sheet; reduced motion = snap.
- [x] M1.3 `/twin`: StatStrip (4 Stats: Health, Avg turnaround, Ships waiting, Crane idle; all `sim`), controls (Run the day · pause · 1× 5× 15× 60× · policy Manual|Conductor · seed), WhatIfBar (6 buttons with one-click defaults), ConductorQueue (pending first, approve/override inline, "Open" → `/decisions?id=`), ShipStrip.
**Accept:** WORKFLOWS J1 passes; 60 fps at 15×. Screenshot.

### M2: Decisions + What-if (30 min) ★★★★☆
- [x] M2.1 `/decisions`: DecisionList (tabs All / Needs approval / Auto / Overridden, filter by `?kind=`), DecisionAnatomy (5 panels in the Bunker layout: Inputs → Options with score bars and "rejected: draft 14.5 m > 13 m" → Choice + reason → Guardrails ✓/✗ → Proof est.), Approve / Override with a reason select. A side panel "Explain in plain words" tagged `planned`, with the template reason shown and a note "LLM copilot planned: see Vision".
- [x] M2.2 `/whatif`: 6 InjectionCards (what it does, default target) → run → CompareView (keep vs re-plan: KPI deltas + two mini twins of the 60-min horizon) → "Apply to live twin" (sends `decide`).
**Accept:** WORKFLOWS J2 passes from both `/twin` and `/whatif`. Screenshots.

### M3: Proof, Ops, Containers, Berths (35 min) ★★★☆☆
- [x] M3.1 `/proof`: ProofHeadline (sentence built from numbers), CiRow per KPI (baseline mark, conductor mark, CI whisker, Δ), GhostTwins (seed 1, synced clocks), seeds 10/30/100, MethodBox.
- [x] M3.2 `/ops` tabs (kit `Tabs`): Fleet · Drivers · Cranes · Maintenance · Yard & dispatch (block fill bars with 80/85/90 marks + rake cards with fill % and at-risk) · Alerts. Planned columns ("Fault risk 24 h", "ETA p90") in grey with `planned` and "—".
- [x] M3.3 `/containers`: SearchBox (Bunker `/check` pattern: accepts messy input, says what it parsed, ISO check with a suggestion), Lifecycle (6 columns with counts), ContainerCard (state, ship, block, reefer temp vs setpoint, IMDG, dispatch, history).
- [x] M3.4 `/berths`: BerthBoard (6 rows). Gantt only if ahead (cut line).
**Accept:** WORKFLOWS J3, J4 pass. Screenshots.

### M4: Tour wiring + polish (15 min) ★★☆☆☆
- [x] M4.1 Tour deep links land on the right state (e.g. stop ② opens the latest berth decision; stop ⑥ scrolls to the yard).
- [x] M4.2 `charles-polish` on `/`, `/twin`, `/decisions`, `/proof`, `/vision`; `npx impeccable detect` on `/` and `/twin`; keyboard path; `aria-live` on the queue and the health chip.
- [x] M4.3 `pnpm lint && pnpm build && pnpm vitest run --reporter=dot` green.
- [x] M4.4 Security gate on the whole repo: `insecure-defaults` audit + `semgrep` scan (important-only) + `pnpm audit --prod`; check the headers on the production build (`curl -I`); try hostile params (`?seed=-1`, `?seed=1e99`, `?q=<script>`, `?kind=../../`) → plain messages, no crash.

### M5: Deploy + freeze (15 min) ★☆☆☆☆
- [x] M5.1 `vercel --prod` (project `sangam-portsync` unless the owner says otherwise); curl `/` 200; incognito run of the tour.
- [x] M5.2 Freeze shots into `docs/screens/final/`: (1) `/twin` at 15× mid-run, (2) `/proof`, (3) `/decisions` anatomy for a re-plan after a crane fault, (4) landing hero, (5) `/vision`.
- [x] M5.3 CURRENT-STATE (what runs / what's shown as planned), CHANGELOG, SESSION-LOG, state.json, START-HERE. Message the deck team: link + shots + the Proof numbers.
**Accept:** the live link works in incognito on desktop and phone; shots exist; numbers recorded.
