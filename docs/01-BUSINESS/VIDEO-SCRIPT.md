---
doc: video-script
status: ready (record after 21:45)
last_updated: 2026-12-11
---

# Sangam: Round-1 video (target 3:30, limit 3–5 min)
**Rule (Unstop, Round 1):** a mandatory 3–5 minute presentation video explaining the solution; share an accessible YouTube / Google Drive link. Under 3:00 risks a rule miss, so keep it ≥ 3:10.
**Pipeline (tonight, fast):** Playwright screen captures of the live app (`tools/shoot.mjs` style, 1920×1080, 2× scale) + the PPT slides as stills → voice-over (team member live, or the ElevenLabs "Eric" voice from `~/Documents/templates/qorescope-video-playbook.md §5`, owner's choice) → edit in CapCut/DaVinci, or Remotion with `ShotSeq` if time allows (playbook §8). Captions on (judges often watch muted). Music low (−20 dB), royalty-free or none.
Every number below matches the PPT and its source. `{{…}}` = from the app's Proof panel.

| Time | Visual | Voice-over (≈ 470 words total, ~140 wpm) | On-screen text |
|---|---|---|---|
| 0:00–0:15 | Slow pan over the twin at 1×, ships gliding in | "This is a port. Six berths, eighteen cranes, sixty trucks, a yard and a rail siding. Every few minutes a ship arrives, and every box on it has to reach the right truck, the right yard block and the right train." | **Sangam** · PS-02 PortSync |
| 0:15–0:40 | Slide 2 bar chart (48.84 h vs 27.43 h) | "India's major ports take almost forty-nine hours on average to turn a ship around. The best, JNPA, does it in twenty-seven. The gap isn't cranes or concrete. It's coordination. Berth, crane, truck, yard and rail are planned in different rooms, mostly by phone." | 48.84 h avg · 27.43 h JNPA · FY26 (Lok Sabha) |
| 0:40–0:55 | Map still: Vadhavan, Palghar | "And right here in Palghar, Vadhavan is being built: a port for two hundred and ninety-eight million tonnes a year. You can't run that by phone." | Vadhavan · ₹76,220 cr · 298 MTPA (PIB 2026) |
| 0:55–1:15 | Twin at 15×; orange ring on a berth; first card slides in | "Sangam is a live digital twin of the port, with a decision engine we call the Conductor. It plans every berth, crane, truck, driver and rake together, and tells the operator why." | Live twin · Conductor |
| 1:15–1:40 | Zoom on a decision card + factor bars | "Here it sends this ship to berth three, not berth one. Berth three is free now and next to the reefer block where eighteen of its boxes go. Each card shows the factors, the option it beat and the minutes it saves. The operator can approve or override." | "B3, not B1: saves 6 min (est.)" |
| 1:40–2:00 | Pre-staged trucks queuing at the quay before berthing | "The booklet says a ship gets five to seven minutes at the berth. That's an F1 pit stop, and pit crews win by being in place before the car arrives. So Sangam pre-stages the trucks, drivers and yard slots before the ship docks." | Pre-staged 6/6 |
| 2:00–2:30 | Click "Break a crane" → compare card → Approve → re-route | "Now let's break something. Crane seven fails. Sangam forks the port, plays both futures and shows them side by side: keep the plan and this ship is thirty-eight minutes late, or move crane nine over and re-route six trucks, and it's one minute late. Approve, and the port re-plans." | Keep: +38 min · Re-plan: +1 min |
| 2:30–3:00 | Proof sheet running → CI rows → ghost twins | "But don't trust a demo, trust a test. The Proof panel runs the same rush hour thirty times, once with today's manual first-come-first-served rules and once with the Conductor. Turnaround drops by {{x}} percent, crane idle by {{y}} percent, and that's with confidence intervals, not a slide." | Turnaround −{{x}}% · 30 seeds |
| 3:00–3:15 | `/containers` search → card | "Shippers can track any box by container number, bill of lading or booking, including reefer temperature and the train it leaves on." | TCLU 482193 0 → Rake R-03 |
| 3:15–3:35 | Slide 3/5 architecture diagram | "In production, the same twin reads ship positions, the national PCS1x and Sagar Setu systems, the terminal's own messages, and sensors on cranes and trucks. Solvers decide, models predict, and the AI only explains." | Solvers decide · models predict · AI explains |
| 3:35–3:45 | Slide 7 conclusion + team | "Sangam. One live port. Every move planned. Every minute proved. Built for Palghar's ports." | Team name · PS-02 · NavUtkarsh × Leo 2026 |

## Shot list (capture after the 21:45 freeze)
1. `/` paused at 00:00 → Run the day → 15× (20 s clip)
2. Decision card close-up (crop of the rail)
3. Ship strip showing "pre-staged 6/6"
4. Break a crane → compare card → Approve → re-route (25 s)
5. Proof sheet: progress → results → ghost twins (25 s)
6. `/containers` search (10 s)
7. Slides 2, 3, 7 as stills

## Checklist
- [ ] 3:10–3:50 long
- [ ] Captions on; numbers match the deck
- [ ] Simulated data mentioned once ("on our simulated port")
- [ ] Link opens in incognito (YouTube Unlisted, or Drive "Anyone with the link")
- [ ] Link + QR on PPT slide 6
