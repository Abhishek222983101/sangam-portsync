<div align="center">

<img src="docs/assets/hero.svg" alt="Sangam: every berth, crane and truck. One live plan." width="100%">

**A live digital twin of a container port, and a decision engine that plans it, proves the plan, and lets the operator decide.**

<a href="https://sangam-portsync.vercel.app"><img src="https://readme-typing-svg.demolab.com?font=IBM+Plex+Mono&size=18&duration=2600&pause=900&color=1D3CFF&center=true&vCenter=true&width=760&lines=Sense+%E2%86%92+Simulate+%E2%86%92+Decide+%E2%86%92+Prove+%E2%86%92+Act;One+live+twin+for+berth%2C+crane%2C+truck%2C+yard+and+rail;Every+plan+proved+on+a+ghost+port+before+anyone+acts;Solvers+decide.+The+operator+has+the+last+word." alt="Sense, simulate, decide, prove, act"></a>

[![Watch the demo](https://img.shields.io/badge/▶_watch_the_demo-3:40-c81e1e?style=flat-square&logo=youtube&logoColor=white)](https://youtu.be/gtF9zCbHehM)
[![Live demo](https://img.shields.io/badge/live_demo-sangam--portsync.vercel.app-1d3cff?style=flat-square)](https://sangam-portsync.vercel.app)
[![Judge tour](https://img.shields.io/badge/start-the_judge_tour-09090b?style=flat-square)](https://sangam-portsync.vercel.app/twin?tour=1&s=1)
![Tests](https://img.shields.io/badge/tests-35_passing-0f7b4b?style=flat-square)
![Data](https://img.shields.io/badge/data-simulated,_labelled-92560a?style=flat-square)
![Stack](https://img.shields.io/badge/Next.js_16-React_19-09090b?style=flat-square)

NavUtkarsh × Leo Hackathon 2026 · **PS-02 PortSync** · Round 1

</div>

## 🎬 Watch the demo (3:40)

<p align="center">
  <a href="https://youtu.be/gtF9zCbHehM"><img src="docs/assets/video-poster.jpg" alt="Watch the Sangam demo video on YouTube" width="78%"></a>
</p>

<p align="center"><sub>Problem → idea → deck → live prototype → proof → roadmap. Narrated, real footage of the live site, captions on.</sub></p>

<div align="center">

| | Chapter | | Chapter |
|---|---|---|---|
| [`0:00`](https://youtu.be/gtF9zCbHehM?t=0) | The problem: ships wait, cranes idle | [`1:26`](https://youtu.be/gtF9zCbHehM?t=86) | **Live demo**: run the day, break a crane, approve |
| [`0:23`](https://youtu.be/gtF9zCbHehM?t=23) | Why: 48.84 h vs 27.43 h | [`2:56`](https://youtu.be/gtF9zCbHehM?t=176) | Proof: 30 paired simulated days |
| [`0:40`](https://youtu.be/gtF9zCbHehM?t=40) | Problem statement 02, PortSync | [`3:13`](https://youtu.be/gtF9zCbHehM?t=193) | What's next: pilot, driver app, Vadhavan |
| [`0:52`](https://youtu.be/gtF9zCbHehM?t=52) | Sangam: how it works | [`3:29`](https://youtu.be/gtF9zCbHehM?t=209) | Try it yourself |

</div>

<p align="center"><img src="docs/assets/video-preview.gif" alt="22 seconds from the video: the live twin runs the day, then a crane breaks" width="88%"><br><sub>22 seconds from the video: the twin runs the day, then a crane breaks.</sub></p>

---

## The problem

India's major ports take **48.84 h** on average to turn a ship around; the best, JNPA, takes **27.43 h** ([Lok Sabha Q.3331](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2296102)). The gap is not cranes or concrete. It is coordination: berth, crane, truck, driver, yard and rail are planned in separate places, often by phone, so one broken crane becomes a queue of trucks, a late ship and a missed train. **Vadhavan**, a ₹76,220 crore port in Palghar district, is coming ([PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2294245)). A port built from scratch can run on a live twin from its first day.

## The idea

**Sangam** is one live twin of the port plus one decision engine, the **Conductor**. It plans berth, cranes, trucks, drivers, yard and trains *together*, tests each plan on a copy of the port, and shows the operator exactly how many minutes it saves. The operator approves or overrides. **Solvers decide, models predict, a language model (later) only explains, and the human has the last word.**

<p align="center"><img src="docs/assets/loop.svg" alt="The loop: sense, simulate, decide, prove, act, then back to sense" width="100%"></p>

Four things set it apart:

1. **Proof before action.** The same simulated day runs under today's manual first-come-first-served rules and under the Conductor. Every impact number on the site comes from that paired test, never from a slide.
2. **Pit-crew pre-staging.** With a berth window of minutes, trucks and drivers are lined up *before* the ship touches the quay, like an F1 pit stop.
3. **One-click what-if.** Break a crane, delay a ship or a train. The twin forks into "keep the plan" and "re-plan"; you approve the better future.
4. **Every decision explains itself:** inputs, options rejected and why, choice, safety checks, proof.

## What you can try (and the booklet items it covers)

| PS-02 requirement | Status | Where |
|---|---|---|
| Digital twin that updates live | ✅ runs | [`/twin`](https://sangam-portsync.vercel.app/twin) |
| What-if testing | ✅ runs (6 disruptions) | [`/whatif`](https://sangam-portsync.vercel.app/whatif) |
| **A.** Live dashboard, port health score, KPIs | ✅ runs | `/twin`, header chip |
| **B.** Ship tracking, berth status, automatic dock allocation | ✅ runs | [`/berths`](https://sangam-portsync.vercel.app/berths), [`/decisions`](https://sangam-portsync.vercel.app/decisions) |
| **C.** Smart allocation of crane, vehicle, driver, dispatch time | ✅ runs | `/decisions` (five panels) |
| **D.** Fleet, driver duty and trips, maintenance | ✅ runs | [`/ops`](https://sangam-portsync.vercel.app/ops) |
| **E.** Container tracking by number, B/L, booking; lifecycle; reefer and hazard | ✅ runs | [`/containers`](https://sangam-portsync.vercel.app/containers) |
| **F.** Yard and warehouse early warning, rail and road dispatch | ✅ runs | `/ops?tab=yard` |
| **G.** Alerts, fuel, CO₂, utilisation | ✅ runs | `/ops?tab=alerts`, [`/proof`](https://sangam-portsync.vercel.app/proof) |
| Flow: ship → dock → crane → vehicle → driver → warehouse → dispatch | ✅ guided | the **judge tour**, 7 stops |
| Measurable impact | ✅ 30 paired days, 95% ranges | `/proof` |
| Comparison with existing systems | ✅ sourced | [`/vision`](https://sangam-portsync.vercel.app/vision#compare) |
| Innovation: forecasting, predictive maintenance, IoT, offline app, blockchain documents | 🟦 designed, labelled *planned* | `/vision` |
| Future scope and roadmap | ✅ | `/vision` |

Everything marked ✅ is working on simulated data and carries a `sim` or `est.` tag. Everything marked 🟦 is a designed screen tagged `planned`. Nothing is presented as measured at a real port.

<table>
<tr>
<td width="50%"><img src="docs/assets/shot-twin.png" alt="The live twin"><br><sub><b>Live twin</b>: ships, cranes, trucks, yard and rail, with the Conductor's decisions pulsing blue.</sub></td>
<td width="50%"><img src="docs/assets/shot-decision.png" alt="A decision in five panels"><br><sub><b>Decisions</b>: inputs, options, choice, guardrails, proof. Approve or override.</sub></td>
</tr>
<tr>
<td><img src="docs/assets/shot-whatif.png" alt="What-if lab"><br><sub><b>What-if</b>: break something, compare keep vs re-plan.</sub></td>
<td><img src="docs/assets/shot-proof.png" alt="Proof"><br><sub><b>Proof</b>: manual vs Conductor, with ranges. Worse numbers are shown too.</sub></td>
</tr>
</table>

## The proof (read from `data/proof/latest.json`, 30 simulated days, paired, 95% range)

<p align="center"><img src="docs/assets/proof.svg" alt="Manual vs Sangam over 30 paired simulated days: turnaround, anchorage wait and crane idle fall; truck idle rises" width="100%"></p>

| Measure | Manual | Conductor | Difference (95% range) |
|---|---|---|---|
| Ship turnaround | 81.5 min | 65.0 min | **−16.6 min** (−18.3 to −14.9) |
| Anchorage wait | 49.0 min | 35.9 min | **−13.2 min** (−14.8 to −11.5) |
| Crane idle | 50.6 % | 31.8 % | **−18.9 pts** (−19.8 to −17.9) |
| Moves per hour | 232.7 | 259.4 | **+26.6** (+23.9 to +29.3) |
| Fuel burned | 2,274 L | 1,680 L | −594 L (−625 to −564) |
| Rakes on time | 38.3 % | 46.1 % | +7.8 pts (+3.9 to +11.7) |
| Truck idle | 72.9 % | 80.2 % | **+7.3 pts, worse**: pre-staged trucks wait under cranes |
| Berth occupancy | 69.8 % | 69.6 % | no difference (range includes zero) |

> This is a model of a port, not a port. The baseline is written to match what a busy planner does by hand and is never weakened to make the Conductor look better. The next step is shadow mode at a real terminal, where these numbers get checked against reality. Reproduce: `pnpm proof`.

## How it works

```mermaid
flowchart LR
    subgraph Browser["Browser (Next.js 16)"]
        UI["Pages: twin · decisions · what-if · proof · ops · berths · containers · vision"]
        ST["zustand store"]
        subgraph W["Web Worker"]
            R["runner: speed, frames ≤ 10/s"]
            E["engine (pure TypeScript)<br/>discrete-event sim · seeded RNG<br/>Conductor · manual baseline<br/>Hungarian matching · what-if fork · proof"]
        end
    end
    UI <--> ST <--> R --> E
    E -->|decision records| ST
    D[("data/: scenario, layout,<br/>proof/latest.json")] --> E
```

- **Twin:** a discrete-event simulation (time-ordered queue, seeded random streams). A crane with no truck under it waits; that waiting is where time is lost.
- **Conductor:** hard rules first (draft, maintenance, duty hours, fuel reserve, hazmat), then scores. Berth scoring, cranes split by remaining moves with lending and no crossing, trucks and drivers matched together with the Hungarian algorithm, pre-staging, zone-aware yard slots, rake filling by cut-off.
- **What-if:** fork the world, run 60 minutes frozen vs re-planned with the same random numbers, compare.
- **Proof:** many seeded days under both plans, paired differences, t-interval.
- **Safety:** Sangam never writes to equipment, a language model never decides, every override is recorded. The page ships a strict CSP, no server routes, no secrets, validated URL parameters and worker messages.

## Prototype and future scope

| Runs today (simulated) | Built next (shown as `planned` on `/vision`) |
|---|---|
| Event-simulation twin in a Web Worker | Rust twin core (WebAssembly) fed by live events |
| Scored berths, Hungarian matching, rake fill | OR-Tools CP-SAT on a rolling 2 h and 24 h horizon |
| Keep-vs-re-plan forks, paired-seed proof | Parallel ghost runs, calibration against history |
| Fleet, drivers, yard, containers, alerts | AIS, terminal EDI (BAPLIE, COPRAR, COARRI, CODECO), crane and gate IoT |
| Templated decision reasons | ETA and fault-risk forecasts; language-model explainer (explains, never decides) |
| — | PCS1x, Sagar Setu, ICEGATE, FOIS, DCSA eBL; offline driver app |

Roadmap: prototype (Dec 2026) → finale → shadow pilot at one terminal (H1 2027) → live pilot (H2 2027) → several terminals, ready for Vadhavan phase 1 (2028 to 2030). The full production design is in [`docs/03-SYSTEM/VISION-ARCHITECTURE.md`](docs/03-SYSTEM/VISION-ARCHITECTURE.md).

## Demo video: how it was made

The video in [`video/`](video/README.md) is built from code: a script of 23 spoken lines, an Indian English voice (Fish Audio TTS, best of two takes per line, checked by Whisper), real Playwright recordings of the live site ([`tools/record-clips.mjs`](tools/record-clips.mjs)), slides from the team deck, and a Remotion edit where every caption and graphic is timed to the spoken word. The music is original and generated in code, and the mix is mastered to -14 LUFS.

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # 35 tests: determinism, guardrails, forks, statistics
pnpm proof        # regenerates data/proof/latest.json
pnpm build
```

No environment variables, database or API keys are needed.

## Repository map

```
app/            Next.js routes: (site)/ twin · decisions · whatif · proof · ops · berths · containers · vision · how
components/     ui/ kit/ landing/ site/ guide/ twin/ conductor/ whatif/ proof/ ops/ containers/ berths/ vision/ sim/
engine/         pure simulation + Conductor (see engine/README.md)
worker/         Web Worker, zod-validated protocol, main-thread client
data/           scenario, port layout, proof output
content/        copy, sources, tour guides, vision modules
lib/            store, URL-param parsers, formatting
tests/          vitest
tools/          proof runner, screenshots, e2e smoke journey, demo and video clip recorders
video/          the demo video as code: script, voice tools, Remotion edit (see video/README.md)
docs/           00-START-HERE → 01-BUSINESS → 02-PRODUCT → 03-SYSTEM → 04-DELIVERY (the project notebook)
AGENTS.md       operating rules for AI agents working in this repo
```

Every folder has a README. Agents start at [`AGENTS.md`](AGENTS.md) and [`docs/00-START-HERE.md`](docs/00-START-HERE.md).

## Sources

Eleven references, listed on the [landing page](https://sangam-portsync.vercel.app/#sources) and in [`docs/01-BUSINESS/PITCH-PPT-CONTENT.md`](docs/01-BUSINESS/PITCH-PPT-CONTENT.md).

## Credits

UI shell, tokens and components come from the team's own Bunker app. The pipeline hero is adapted from the 21st.dev "RevOps Pipeline Hero". Allo font by Josh Puckett (SIL OFL). Full list in [`CREDITS.md`](CREDITS.md).
