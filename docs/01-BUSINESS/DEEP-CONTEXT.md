---
doc: deep-context (event brief, PS choice, ambition analysis)
status: filled
last_updated: 2026-12-11
---

# NavUtkarsh × Leo Hackathon 2026: deep context

## 1. The event [CONFIRMED from the portal, Unstop and booklet, 11 Dec 2026]
| | |
|---|---|
| Organiser | NavUtkarsh with the Leo Club of Tarapur (Lions Club Tarapur); sponsors CodeCrafters, Sinhal Classes, Adaption, Aarush Infra, MyResearchGo |
| Portal | https://navutkarsh.pages.dev/ · Unstop: https://unstop.com/hackathons/navutkarsh-x-leo-hackathon-2026-innovate-build-solve-real-world-problems-navutkarsh-1771952 |
| Team | 2–4, cross-college allowed, one PS per team, one team per student |
| Round 1 (online) | PPT (official 7-slide template) + working prototype + **mandatory 3–5 min video** link. Unstop stage ends **11 Dec 2026, 01:29 PM EST = 23:59 IST**. (The portal banner says 10 Dec and the PS page still says 6 Dec; Unstop is the latest.) |
| Shortlist | Top 25–30 teams, 15–20 Dec, on the Results page; ₹500/team to confirm |
| Finale | 26 Dec 2026, 12 h offline, Viraj International School, Boisar. **New problem statements** (software PS announced at midnight 25 Dec; hardware 48 h before). Two mentoring rounds; jury picks the Top 10 mid-day; final demo |
| Prizes | ₹15,000 / ₹10,000 / ₹5,000 + goodies; certificates for all finalists |
| Jury pillars | Problem understanding · Innovation · Feasibility · Working prototype · Impact (+ the booklet asks for a comparison with existing systems) |
| Data rule | Simulated / sample / mock data is fully acceptable |
| IP | Teams keep their IP. Original work only (plagiarism = DQ), third-party resources acknowledged |
| Contact | navutkarsh.hackathon@gmail.com · WhatsApp community in the booklet |
Local files: booklet PDF + text and the PPT template in `docs/research/`.

## 2. Why PS-02 (ranking of all five, 11 Dec)
| Rank | PS | Verdict |
|---|---|---|
| 1 | **02 PortSync** | Strong local hook (Vadhavan in Palghar), the most visual demo (a moving twin + what-if), the impact proof is built into the brief, likely fewer strong rivals, and it overlaps our NiryatIQ export/shipping knowledge (no code reuse) |
| 2 | 04 FactoryPulse | Strongest emotional hook (Tarapur MIDC accidents: Aug 2025 nitrogen leak killed 4; Jul 2026 reactor blast killed 1; raised in the Assembly 10 Dec 2026), but the most crowded "dashboard" PS with a long 10-step workflow |
| 3 | 03 ResearchGraph | Most novel but heavy (agents running experiments); no local angle |
| 4 | 01 MAHSR Connect | Boisar is a station, but it's the most crowded consumer-app PS, a 9-screen flow, hard to stand out |
| 5 | 05 OpenForge | Needs live hardware tonight |
The Round-1 choice only buys shortlisting; the finale uses new problem statements. So we optimise for **the most impressive working prototype + deck by 23:59 tonight**.

## 3. Ambition pass (Felix Rieseberg's four knobs, via the "deeper" prompt)
1. **What a top professional would do that the brief doesn't ask for:** a port operations researcher wouldn't build a dashboard first. They'd build a **calibrated discrete-event simulation**, solve **berth + crane + truck together on a rolling horizon**, and **measure against a baseline on the same day**, reporting confidence intervals, not single numbers.
2. **Rawest material:** AIS position streams; EDIFACT messages (BAPLIE, COPRAR, COARRI, CODECO, IFTSTA); crane PLC cycle logs; gate OCR timestamps; FOIS rake data; the port's own published turnaround (Lok Sabha / Sagar Unnati) to calibrate against. Tonight we simulate them, with parameters stated openly.
3. **Methods and tools:** DES with a seeded event queue; berth scoring (→ CP-SAT in production); the Hungarian algorithm for truck–driver matching; MPC rolling horizon (Cahyono et al. 2019); Monte Carlo with paired seeds; pre-staging borrowed from F1 pit stops; arrival sequencing borrowed from air-traffic AMAN.
4. **Outside check:** the Proof panel (same seeds, baseline vs Conductor, 95% CI); golden-scenario regression tests; in a pilot, shadow-mode agreement with real planners and calibration against the port's published turnaround (±10%).
Left open for the owner: the product name (Sangam is a working name), the voice for the video, and whether to add an LLM copilot.

## 4. Key facts (each with its source; reuse only these numbers)
| Fact | Value | Source |
|---|---|---|
| All-major-port avg turnaround FY26 | 48.84 h | Lok Sabha Q.3331 (PIB PRID 2296102), 7 Aug 2026 |
| JNPA turnaround FY26 | 27.43 h | same |
| Mumbai Port turnaround FY26 | 64.05 h | same |
| JNPA CPPI 2025 rank | 22nd (Singapore 21st, Shanghai 23rd) | same |
| JNPA export / import dwell FY26 | 73.8 h / 26.4 h | NLDS FY26 report |
| Vadhavan cost, capacity | ₹76,220 cr; 298 MTPA; approved 19 Jun 2024 | PIB PRID 2294245, 4 Aug 2026 |
| Vadhavan TEU | 23.5M TEU (two phases) | ETInfra, 28 Mar 2026 |
| Vadhavan phase 1 | 4 container terminals by 2030 (target) | BusinessLine, 28 Jan 2026 |
| Vadhavan links | 22.22 km rail (₹1,765 cr), 32.74 km road (₹2,528.76 cr) | PIB PRID 2294245 |
| Literature gain, berth + QC MPA vs FCFS | −6 to −9% cost (sim), −6% field | Cahyono et al., IEEE T-ITS 2019 |
| Rotterdam departure idle | 47 → 32 min | PortXchange case study |
| PCS1x | IPA, launched 11 Dec 2018, cloud PCS | PIB PRID 1555546 |
| Sagar Setu | go-live 26 Jun 2025, 80+ ports, 40 stakeholders | PIB PRID 2139903 |
| Navis N4 | standard TOS at APMT/GTI Mumbai (JNPA) | Navis/SCXchange 2021 |

## 5. Sensitivities
- Vadhavan faces local protests (fisherfolk, land; Frontline, 3 Dec 2026). Don't make the pitch "pro-Vadhavan politics". Frame Sangam as working for **any** port, and point to less fuel burned, fewer emissions, and skilled local jobs.
- The booklet's "GOES port" isn't defined, and its 5–7 min berth window is far from real-world numbers. Use it as a design constraint and never correct the jury (VISION §1).
