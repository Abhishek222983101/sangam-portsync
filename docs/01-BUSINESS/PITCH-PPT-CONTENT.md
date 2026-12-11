---
doc: pitch-ppt-content
status: ready for the deck team
last_updated: 2026-12-11
---

# Sangam (PS-02 PortSync): PPT content and design brief

**For the deck team.** This fills the **official 7-slide NavUtkarsh template** (`docs/research/NavUtkarsh_X_Leo_Hackathon_2026_Idea_Submission_Template.pptx`). Keep their layout and headings; put our words into their boxes. Each slide below gives: **what goes in each template box**, the **visual** to make (with a Gemini prompt where an image helps), **speaker notes** for the video, and **sources**.

> **Read before building**
> 1. Submit on Unstop by **11 Dec 2026, 23:59 IST**, with the PPT + prototype link + 3–5 min video link (the video is mandatory). Aim to upload by 23:30.
> 2. Rewrite lines in your own words where you like, but **keep every number and its source**. Don't add numbers that aren't here.
> 3. Values in `{{double braces}}` are measured by the prototype. Fill them from the live app's **Proof** panel at about 21:45. If the app shows a different number, use the app's number.
> 4. **Team ID can be left blank** (organiser notice, 30 Nov).
> 5. Name the file `TeamName_PS02_Sangam.pptx`, and also export a PDF.
> 6. "Sangam" is a working name (it means confluence: sea, rail and road meet at the port). If the team renames it, use find-and-replace.

---

## 0. Look of the deck (applies to every slide)

Their template already has a style. Inside its content boxes, use this:

| Token | Value | Use |
|---|---|---|
_Matches the prototype's look (the Bunker UI: white, one blue, serif headlines)._
| Ink | `#09090B` | Headings, body |
| Background | `#FAFAFA` / white `#FFFFFF` | Slide content area, cards |
| Brand blue | `#1D3CFF` | **One** highlight per slide: the key number or the Sangam decision |
| Twin dark | `#0B0D10` | Behind app screenshots of the twin |
| Good | `#0F7B4B` | Gains, "after" |
| Risk | `#C2261B` | Delays, idle, "before" |
| Fonts | Instrument Serif (slide titles and big numbers), IBM Plex Sans or Inter (body), IBM Plex Mono (IDs like `B3`, `QC-07`, `TCLU 482193 0`) | Free on Google Fonts |

Rules: at most 6 bullets per box, at most 12 words per bullet; a source next to every number; no purple, no gradients, no glowing "AI brain" clip art; diagrams made by us (judges zoom in on them).

**Gemini style prefix** (paste before every image prompt so the images match):
> *"Flat vector illustration, top-down nautical chart style, white background, near-black (#09090B) hairline line work, one brand-blue (#1D3CFF) accent, no gradients, no glow, no 3D, no photorealism, no text or numbers (leave empty rounded label boxes), 16:9, high resolution."*

---

## SLIDE 1: Team details (template page 1)

| Template box | Fill with |
|---|---|
| Team name | _<team name>_ |
| Team ID | leave blank |
| Problem statement (no. & name) | **02 · PortSync** (Smart Digital Twin and Intelligent Resource Platform for a GOES Port) |
| Team leader | _<name>_ |
| Team members (2 to 4) | _<names, comma separated>_ |
| College / institution | _<college>_ |

Optional subtitle under the team name: **Sangam: a live twin that runs a port like a pit crew.**

---

## SLIDE 2: Detailed problem statement

| Template box | Text |
|---|---|
| **Chosen problem statement** | 02 · PortSync: "Design one connected platform that sees every resource, synchronizes them and recommends the best decision at every step." Scope: one GOES port, from ship arrival to rail or road dispatch. |
| **Who is affected** | Port control and berth planners · crane and yard supervisors · truck drivers · rail and road dispatch desks · shipping lines and exporters waiting on cargo · Palghar, where Vadhavan, India's largest greenfield port, is being built. |
| **The core problem** | Berth, crane, truck, driver, yard and rail decisions are made by different people with different tools, mostly by phone and spreadsheet. Nobody sees the whole port at once, so one late crane or truck idles the rest. And there's no way to test a plan before running it on real ships. |
| **Why it matters** | Ship time in port is the global measure of a port (World Bank CPPI). Every idle hour costs berth capacity, fuel, emissions and the shipper's money. Vadhavan is being built for 298 MTPA (23.5M TEU); coordinating that by hand won't scale. |
| **Evidence / data point** | Average ship turnaround at India's major ports: **48.84 h** (FY 2025–26). JNPA, the best: **27.43 h** (Lok Sabha Q.3331, 7 Aug 2026). JNPA export containers wait **73.8 h** in port (NLDS FY26). |

**Visual (right side or below):** a horizontal bar chart we draw ourselves: "Average ship turnaround, FY26 (hours)": All major ports 48.84 · Mumbai 64.05 · JNPA 27.43. Highlight JNPA in orange with the label "best in India, ranked 22nd globally (CPPI 2025)". Caption: "The gap between the average and the best is coordination, not concrete."

**Speaker notes (≈35 s):** "India's major ports take almost 49 hours on average to turn a ship around. The best, JNPA, does it in 27. The difference isn't cranes or concrete. It's coordination: berth, crane, truck, yard and rail are planned in separate rooms, by phone. Palghar is about to get Vadhavan, a port built for 23 million containers a year. You can't run that with phone calls."

**Sources (footer):** [1] Lok Sabha Unstarred Q.3331, 7 Aug 2026 · [2] NLDS FY2025-26 analytics report · [3] PIB, Vadhavan port, 4 Aug 2026 · [4] ETInfra, 28 Mar 2026

---

## SLIDE 3: Proposed solution

### Solution flow boxes (the template's 4 boxes)
| Box | Text |
|---|---|
| **INPUT** (data, sensors, users) | Ship ETAs (AIS) · berth and crane status · truck GPS, fuel and health · driver duty hours · container list (ID, B/L, priority, reefer) · yard and warehouse capacity · rail rake slots |
| **PROCESS** (logic, AI, rules) | A live **digital twin** (event simulation of the port) + the **Conductor** decision engine: berth plan, crane split, truck-and-driver matching (Hungarian algorithm), dispatch plan, re-planned on a rolling horizon. It tests every plan on a "ghost" copy of the port first. |
| **OUTPUT** (result, alert, action) | One recommendation per decision, with the reason and the minutes it saves · alerts (berth clash, yard ≥ 85%, crane fault, rake at risk) · live KPIs and the port health score |
| **USER** (who benefits) | Port controller approves or overrides · supervisors and drivers get their next job · shippers track containers by ID or B/L |

### Diagram box: "Insert your architecture diagram or workflow image here"
Draw this by hand (draw.io, Excalidraw or PowerPoint shapes). It's the 7-step flow from the booklet, with Sangam's engine underneath:

```
 Ship arrives → Dock allocation → Crane assignment → Vehicle allocation → Driver assignment → Warehouse → Rail / Road dispatch
      │               │                  │                   │                    │                 │               │
      └──────────────── live events ────────────────────────────────────────────────────────────────────────────────┘
                                                   ▼
                     ┌───────────────── SANGAM DIGITAL TWIN (event simulation) ─────────────────┐
                     │  ships · 6 berths · 18 quay cranes · 60 trucks · drivers · yard · gate · rail │
                     └───────────────┬──────────────────────────────────────▲───────────────────┘
                                     ▼                                      │ approved plan
                     ┌──────── CONDUCTOR (decision engine) ────────┐        │
                     │ berth scoring · crane split · Hungarian      │        │
                     │ truck–driver match · rail fill · what-if     │────────┘
                     └───────────────┬──────────────────────────────┘
                                     ▼
              Operator: approve / override  →  every choice is logged and the engine learns
```
Colours: twin in near-black, Conductor in brand blue, operator in ink.

| Template box | Text |
|---|---|
| **Solution in one line** | Sangam is a live digital twin of the port with a decision engine that plans every berth, crane, truck, driver and rake, tests the plan on a ghost copy of the port, and shows the operator exactly how many minutes it saves. |
| **What makes it innovative** | **1. Proof before action:** the same port day runs twice, our plan against today's manual first-come-first-served rules, and the minutes saved are shown live. **2. Pit-crew pre-staging:** with a 5–7 minute berth window, trucks, drivers and slots are lined up *before* the ship touches the berth, like an F1 pit stop. **3. What-if in one click:** break a crane, delay a ship or a rake, and the twin forks and re-plans in seconds. **4. Explainable:** every decision has a reason and a score, and the operator can always override (and the engine learns from it). |

**Speaker notes (≈45 s):** "Sangam is two things. A digital twin: a live, moving copy of the port, with every ship, berth, crane, truck, driver, yard block and rail rake. And the Conductor: a decision engine that plans all of them together. The booklet says a ship gets only 5 to 7 minutes at the berth. That's an F1 pit stop, and pit crews win by being in position before the car arrives. So Sangam pre-stages the right trucks, drivers and yard slots before the ship docks. And before any plan touches a real ship, it runs on a ghost copy of the port, so the operator sees the minutes it saves first."

---

## SLIDE 4: Literature review and comparison

| Existing system / paper | What it does | Limitation | Our approach |
|---|---|---|---|
| **Navis N4** terminal operating system (used at GTI Mumbai, JNPA) [5] | The industry-standard TOS: runs one terminal's yard, vessel and gate operations | Built for a single terminal; costly; doesn't plan port-wide across terminals, rail and road; no ghost-run proof of a plan | Sits **above** any TOS as a port-wide twin and connects to it through standard EDI messages |
| **PCS1x** (Indian Ports Association, 2018) + **Sagar Setu** (MoPSW, 2025) [6][7] | National document and message exchange: port calls, payments, track and trace across 80+ ports | Moves **documents**, not cranes and trucks; no live resource optimisation | Uses their data as input and turns it into minute-by-minute **resource decisions** |
| **PortXchange Synchronizer** (Port of Rotterdam) [8] | Shares port-call timestamps so ships arrive just in time | Coordinates **arrival times**, not what happens on the quay; Rotterdam: departure idle cut from 47 to 32 min | Goes inside the port: berth, crane, truck, driver, yard and rail in one plan |
| **Research digital twins:** Yangshan Port DSS (Ding et al. 2023), model-predictive berth + crane allocation (Cahyono et al., IEEE T-ITS 2019) [9][10] | Proved twins + optimisation work: a 6–9% cut in handling and waiting cost vs first-come-first-served; ~6% in a live field trial at Tanjung Priok | Need fully automated terminals or months of integration; research prototypes, not products | Brings the same method (event simulation + rolling-horizon optimisation) to a product that runs on simulated or live data from day one, with a plain operator UI |

| Template box | Text |
|---|---|
| **Our difference** | Others either move documents or run one terminal. Sangam plans the **whole port in one live twin** and **proves each plan on a ghost copy** before it touches a real ship. |

**Speaker notes (≈35 s):** "Ports already have software. Navis runs a single terminal. PCS1x and Sagar Setu move documents. Rotterdam's PortXchange times ship arrivals. Researchers in Shanghai and Jakarta showed that a twin plus optimisation cuts waiting cost by 6 to 9 percent. But nobody gives a port controller one screen that plans the whole port and proves the plan first. That's Sangam."

---

## SLIDE 5: Feasibility, viability and features

### Feasibility
| Box | Text |
|---|---|
| **Technical** | Built and working: an event-simulation twin plus an optimiser runs a full port day in under {{2}} seconds in the browser. Every algorithm is standard, published method: berth scoring, the Hungarian algorithm, rolling-horizon re-planning. |
| **Data / resources** | The prototype uses simulated ships, containers and equipment (the booklet allows this). Production uses AIS feeds, PCS1x/Sagar Setu, ICEGATE, TOS EDI messages (BAPLIE, COARRI, CODECO), FOIS rail data and IoT on cranes and trucks. |
| **Timeline** | Core flow working now (ship arrival → dispatch, what-if, proof). Pilot in shadow mode at one terminal in 3 months; Vadhavan phase 1 targets 2029–30 [4]. |

### Viability
| Box | Text |
|---|---|
| **Cost** | Prototype runs on free tiers. Production pilot: one edge server at the port + a managed cloud database. We sell per berth per month, a small fraction of a TOS licence. _(Show costs as an estimate, not a quote.)_ |
| **Scalability** | Each terminal is a twin "cell"; cells join into a port-wide twin. Thousands of what-if runs in parallel. Event streaming handles about 1M events per hour per port. |
| **Sustainability** | Used by port control rooms daily. Maintained as a SaaS product with open standards (DCSA, EDIFACT), so it outlives any one vendor. Fewer idle engines → less fuel and CO₂, reported per container move. |

### Key features
| Feature | What it does for the user |
|---|---|
| **1. Live twin + port health score** | One screen showing every ship, berth, crane, truck, driver, yard block and rake, plus turnaround, idle time and occupancy |
| **2. Conductor recommendations** | Best berth, crane, truck, driver and dispatch time, each with a reason and minutes saved; approve or override in one click |
| **3. Ghost-port proof + what-if** | The same day under manual rules vs Sangam, side by side; break a crane or delay a rake and see the re-plan |

_(If there's room, add: 4. Container lifecycle board and tracking by container ID / B/L / booking · 5. Alerts and analytics: yard capacity, fuel, utilisation, CO₂ per move · 6. Operator copilot that explains any decision in plain words.)_

### Tech stack
| Layer | Production (vision) | Prototype (built tonight) |
|---|---|---|
| **Frontend** | Next.js + WebGL twin (PixiJS / deck.gl), driver app as an offline-first PWA | Next.js 16, TypeScript, Canvas 2D twin in a Web Worker-driven UI, Tailwind, 9 pages + a guided 7-stop judge tour |
| **Backend** | Rust twin core (event simulation, also compiled to WebAssembly), Go EDI/IoT adapters, Python optimiser (Google OR-Tools CP-SAT), gRPC + WebSocket | TypeScript simulation engine in a Web Worker, Next.js API routes |
| **Database** | PostgreSQL + TimescaleDB + PostGIS, Redis for live state, Redpanda (Kafka) event stream | Seeded JSON scenarios, browser storage |
| **AI / ML** | ETA prediction from AIS (gradient boosting), crane predictive maintenance (anomaly detection), demand forecasting, an LLM copilot that explains but never decides | Rule + optimisation engine, Hungarian algorithm, explainable scoring; LLM copilot (stretch) |
| **Hardware / IoT** | RFID/OCR gate readers, GPS trackers on trucks, vibration sensors on cranes, dock occupancy sensors (MQTT / OPC-UA) | Simulated sensor streams |

**Speaker notes (≈40 s):** "It's feasible because every algorithm here is proven, and it's already working on simulated data, which the booklet allows. In production, the same twin reads AIS, the national PCS1x and Sagar Setu systems, the terminal's own messages and sensors on trucks and cranes. It sits on top of whatever terminal system a port already has, so nobody has to rip anything out."

---

## SLIDE 6: Prototype link and video link

| Box | Fill |
|---|---|
| **Prototype link** | `https://{{sangam-xxx}}.vercel.app` (the final link comes at about 21:45; test it in an incognito window) |
| **QR** | Make one at any QR generator from the link above |
| **Video link** | YouTube (Unlisted) or Google Drive ("Anyone with the link"): `https://{{…}}` |
| **QR** | Same |
| **Screenshot 1** | The twin: port map with ships, cranes and trucks moving, and the health score |
| **Screenshot 2** | Proof panel: Manual vs Sangam, with turnaround / idle / occupancy deltas |
| **Screenshot 3** | Decision anatomy after "Crane QC-07 fault": inputs → options → choice → guardrails → proof |
| _(optional 4th)_ | `/vision`: what runs today vs what we build next |

Screenshots come from `docs/screens/final/` in the repo at about 21:45.

---

## SLIDE 7: Conclusion and references

### Conclusion
| # | Box | Text |
|---|---|---|
| 1 | **What we built** | A live digital twin of a container port with a decision engine that plans berth, crane, truck, driver, yard and dispatch together, and proves each plan on a ghost copy first. |
| 2 | **Impact it creates** | On our simulated port day: turnaround **−{{x}}%**, crane idle **−{{y}}%**, containers dispatched on time **{{z}}%** (measured in the prototype over {{30}} random days). For the port: more ships per berth, less fuel and CO₂, faster cargo for exporters. |
| 3 | **Next steps** | Plug in live AIS + TOS data · 3-month shadow-mode pilot at one terminal · driver mobile app · predictive crane maintenance · ready for Vadhavan phase 1 (2029–30). |

### References
1. Ministry of Ports, Shipping and Waterways, Lok Sabha Unstarred Question 3331 "Turnaround time of ships", 7 Aug 2026. https://www.pib.gov.in/PressReleasePage.aspx?PRID=2296102
2. NICDC Logistics Data Services, "Financial Year Analytics Report 2025-26". https://nldsl.in/pdf/ldb-analytics-ministry-report-fy2025-26.pdf
3. PIB, "Development and modernisation of ports in Maharashtra" (Vadhavan), 4 Aug 2026. https://www.pib.gov.in/PressReleasePage.aspx?PRID=2294245
4. ETInfra, "J Kumar Infraprojects wins ₹2,360 crore contract for Vadhvan Port expressway", 28 Mar 2026. https://infra.economictimes.indiatimes.com/news/roads-highways/j-kumar-infraprojects-wins-2360-crore-contract-for-vadhvan-port-expressway/129857643
5. Navis, "APM Terminals Mumbai implements Navis N4", 2021. https://www.thescxchange.com/articles/4771-apm-terminals-mumbai-seeks-to-improve-efficiency-with-implementation-of-navis-n4
6. PIB, "Indian Ports Association launches PCS1x", 11 Dec 2018. https://pib.gov.in/PressReleaseIframePage.aspx?PRID=1555546
7. PIB, "SAGAR SETU go-live", 26 Jun 2025. https://www.pib.gov.in/PressReleasePage.aspx?PRID=2139903
8. PortXchange, "Optimize operations and reduce port delays" (Rotterdam case study). https://port-xchange.com/case-studies/optimize-operations-and-reduce-port-delays/
9. Ding Y. et al., "Real-time monitoring and optimal resource allocation for automated container terminals: a digital twin application at the Yangshan Port", J. Adv. Transportation, 2023. https://doi.org/10.1155/2023/6909801
10. Cahyono R.T., Flonk E.J., Jayawardhana B., "Discrete-event systems modeling and the model predictive allocation algorithm for integrated berth and quay crane allocation", IEEE T-ITS, 2019. https://doi.org/10.1109/tits.2019.2910283
11. World Bank & S&P Global, "The Container Port Performance Index 2020 to 2024", Sept 2025. https://www.worldbank.org/en/topic/transport/publication/cppi-2024

If space is short, keep 1, 3, 6, 9 and 10 on the slide and put the full list in the video description.

---

## Final checklist before submitting
- [ ] All 7 template slides filled; Team ID blank is fine
- [ ] Every number has its source; `{{…}}` values replaced with the app's Proof panel numbers
- [ ] Architecture diagram drawn by us
- [ ] Prototype link and video link open in an incognito window; QR codes scan
- [ ] Video 3–5 min (aim for 3:30), captions on, set to Unlisted / anyone with the link
- [ ] File `TeamName_PS02_Sangam.pptx` + PDF export
- [ ] Uploaded on Unstop by 23:30 IST
