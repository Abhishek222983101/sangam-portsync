---
doc: start-here
status: filled
last_updated: 2026-12-11
---

# Sangam: start here
> **NavUtkarsh × Leo Hackathon 2026 (Leo Club of Tarapur, Boisar) · PS-02 PortSync**: a smart digital twin and intelligent resource platform for a high-throughput ("GOES") port. Round 1 closes **11 Dec 2026, 23:59 IST** (PPT + prototype + 3–5 min video).
> **Sangam:** a live twin of the port with a decision engine (the Conductor) that plans every berth, crane, truck, driver and rake together, and proves each plan on a ghost copy of the port against today's manual way.

## Read in this order (read only what the task needs)
| File | Holds | Read when |
|---|---|---|
| `04-DELIVERY/BUILD-PLAN.md` | Prototype phases + sub-phases, live checklist, cut lines | Every build session |
| `04-DELIVERY/BUILD-PROMPT.md` | Paste-in prompts: main (P0 + merge), lane A (engine), lane B (shell + content) | Starting a build |
| `03-SYSTEM/SYSTEM-ARCHITECTURE.md` | **Prototype** architecture v2: §0 scope matrix (RUNS / SHOWN / ROADMAP), §2 site map on the Bunker UI, engine, §7 what to port from `~/bunker` | While building |
| `03-SYSTEM/DESIGN-SYSTEM.md` | Bunker look re-skinned for a port: rules, tokens, data tags (`sim`/`est.`/`planned`), page patterns | Any UI work |
| `02-PRODUCT/PRD.md` · `WORKFLOWS.md` | Booklet → requirement traceability · the 4 demo journeys | Before changing a feature |
| `04-DELIVERY/CURRENT-STATE.md` · `DECISIONS.md` · `OPEN-QUESTIONS.md` | What works · locked choices · unknowns | Start of session |
| `03-SYSTEM/VISION-ARCHITECTURE.md` | Full production design (deck/jury); long, don't load for coding | Pitch work only |
| `01-BUSINESS/PITCH-PPT-CONTENT.md` | Slide-by-slide content for the official 7-slide template | Deck team |
| `01-BUSINESS/VIDEO-SCRIPT.md` · `SUBMISSION-PLAN.md` · `DEEP-CONTEXT.md` | Video, tonight's timeline and roles, event brief + PS ranking + facts | Pitch work only |
| `research/` | Official booklet (PDF + text) and the PPT template | When quoting the brief |

## Current state
| | |
|---|---|
| Stage | Docs complete; code not started |
| Next | Prototype is LIVE (https://sangam-portsync.vercel.app). Remaining: PPT (fill {{numbers}} from data/proof/latest.json), video, Unstop submission before 23:59 IST |
| Blocking questions | Q-01 (team details), Q-02 (exact deadline) |
| Live link | — |

## Hard rules
1. Solvers decide, the UI explains. No LLM on the critical path.
2. Same day, two policies: impact numbers come only from the Proof panel (paired seeds, CI).
3. The engine is deterministic: seeded PRNG, no `Math.random` / `Date.now` in `src/engine`.
4. Data is simulated and labelled as such; estimates say "est.".
5. DESIGN-SYSTEM §1 rules are hard rules.

## Truth labels
`[CONFIRMED]` from the brief or team · `[OBSERVED]` seen in code/app · `[ASSUMED]` needs confirming · `[UNKNOWN]` open question · `[DECISION]` see DECISIONS.md
