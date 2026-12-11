---
doc: design-system
status: v2 (Bunker UI ported): supersedes the v1 harbour-chart direction
last_updated: 2026-12-11
canon: ~/bunker/docs/03-design/DESIGN-SYSTEM.md for anything not stated here (tokens, a11y table, component rules)
---

# Sangam design system (Bunker UI, re-skinned for a port)
Read §0 and §1 before any UI change. Order of skills: `frontend-design` (check direction) → `charles-design-laws` + UX laws in CLAUDE.md → build → `charles-unslop` → `charles-ux-animation` → `charles-polish` → `npx impeccable detect` → screenshot with `tools/shoot.mjs`.
Source of the look: `~/bunker/apps/web` (owner's own project; D-08). Bunker's screens to look at before building: `~/bunker/docs/assets/shots/{landing,live}.jpg`, `~/bunker/docs/screens/p9c/{hero-1440-q2,decisions-1440,home-1440,fleet-1440,proofs-1440}.png`.

## 0. Direction
| | |
|---|---|
| **Subject** | Keeping a port flowing, and proving it |
| **Audience** | A judge clicking through alone with no one to ask; a port controller; a teammate filming the demo |
| **Character** | Bunker's calm control room: white and near-white, one brand blue, hairline frames instead of shadows, big Instrument Serif headlines, mono for IDs and numbers. Exact, never dramatic, except a crane in red when it breaks |
| **Signature moments (two only)** | (1) the **pipeline hero** on `/`: port inputs flow into the Conductor and out as berth, crane, truck and rake decisions; (2) the **live twin** on `/twin` in the dark corner-framed panel, with a blue ring when a decision lands |
| **Concept line** | "Every berth, crane and truck. One live plan." · Rule line: "Solvers decide. The operator has the last word." |

## 1. Hard rules (Bunker §1.1 carried over, port-specific additions in bold)
1. No purple, no gradients, no glows, no coloured shadows, no orbs, no sci-fi HUD.
2. Neutral base `#fafafa` / `#fff`. **Blue `#1d3cff` is the brand**, on under ~15% of any screen: links, the primary button, live dots, the Conductor ring, chart strokes.
3. Depth = 1 px hairline + one surface step. Shadows only on popovers and toasts.
4. No emoji. lucide 18 px, stroke 1.5, only where an icon explains.
5. No pill badge above the headline, no vanity stat banner, no fake logos or testimonials.
6. Plain copy. Banned: seamless, unlock, supercharge, revolutionize, all-in-one, AI-powered, next-gen, "!".
7. Left-aligned text, except the landing hero (centred, as in Bunker).
8. One filled primary button per screen, at most one quiet secondary.
9. Sentence case. No tiny ALL-CAPS labels. Exceptions: **berth/crane/rake codes and container numbers in mono (`B3`, `QC-07`, `R-03`, `TCLU 482193 0`)** and the bracket labels (`[ port twin · simulated ]`).
10. Headings 500 (Instrument Serif for H1/section titles only); hierarchy from size; no accented word.
11. Numbered markers only for real sequences: **the 7-step port flow, the 5 decision panels, the tour.**
12. **Every number carries a data tag** (§2.3) and sits next to its unit and source.
13. Nothing moves on its own except live data (the twin, the pipeline hero's autoplay with a Replay control, the marquee with pause on hover). One easing curve. Reduced motion honoured everywhere.
14. Cards say something specific ("Move QC-09 from B4 to B3, re-route 6 trucks: saves 37 min est."), never "Smart optimisation".
15. **SHOWN (future-scope) screens look finished but carry a grey `planned` tag and never show a number that looks measured.**

## 2. Tokens
### 2.1 Base (unchanged from Bunker `globals.css`)
`--bg #fafafa` · `--surface #fff` · `--surface-2 #f4f4f5` · `--ink #09090b` · `--ink-muted #5f6068` · `--hairline rgb(9 9 11/.07)` · `--hairline-strong rgb(9 9 11/.13)` · `--brand/--signal #1d3cff` (hover `#1630d6`) · `--stamp #1f47b8` · `--brand-soft rgb(29 60 255/.06)` · `--good #0f7b4b` · `--warn #92560a` · `--risk #c2261b` (+ `-soft`) · `--radius 10px` · `--ease cubic-bezier(0.22,1,0.36,1)`. Contrast is already measured in Bunker's §1.3 table.

### 2.2 Twin panel (new, scoped to `.twin-panel`)
| Token | Value | Use |
|---|---|---|
| `--twin-bg` | `#0b0d10` | Panel background (as Bunker `/live` map) |
| `--twin-grid` | `rgb(255 255 255 / .05)` | Hairline grid |
| `--twin-water` | `#0f1a24` | Sea band |
| `--twin-land` | `#14171b` | Quay and yard land |
| `--twin-line` | `rgb(255 255 255 / .14)` | Quay edge, lanes, berth outlines |
| `--twin-ink` | `#e7e9ee` | Labels, ship hulls |
| `--twin-muted` | `#8a8f98` | Empty trucks, idle cranes |
| `--twin-brand` | `#5b78ff` | Conductor ring, our decisions (brand blue lifted for a dark bg) |
| `--twin-good` | `#3fb68b` | Loaded trucks, working cranes |
| `--twin-warn` | `#e0a43a` | Waiting (truck, crane waiting for a truck, ship at anchorage) |
| `--twin-risk` | `#f0675b` | Fault, over window, yard ≥ 90% |
| `--twin-rail` | `#b39b78` | Rail lines and rake |

### 2.3 Data tags (Bunker `DataTag`, new kinds)
| Tag | Meaning | Style |
|---|---|---|
| `sim` | Computed by our simulator (live run or Proof) | blue dot + mono "sim" (+ "seed 7" or "30 seeds") |
| `est.` | An estimate inside a decision (minutes saved) | amber outline, mono "est." |
| `planned` | Future scope; illustrative; not built yet | grey outline, mono "planned" |

### 2.4 Type (Bunker)
Allo (body/UI, variable, local), Instrument Serif (display H1 + section titles), IBM Plex Mono (IDs, numbers, bracket labels, tags). Sizes and the `h-lg`, `lead`, `sec-pad` utilities as in Bunker's `globals.css`. Indian number format `Intl.NumberFormat('en-IN')`; the sim clock is `HH:MM` in mono.

### 2.5 Motion (Bunker)
Hover/press 150 ms; Reveal on scroll (once); pipeline hero autoplay 4.2 s per preset with Replay; card enter 300 ms. Twin: linear interpolation of positions; ring pulse 600 ms once per decision. Reduced motion: the twin snaps, no ring (static outline), hero shows preset 1 statically.

## 3. Page patterns (map each Sangam page to its Bunker source)
| Sangam | Bunker pattern | Notes |
|---|---|---|
| `/` | `(site)/page.tsx` sections + PipelineHero | Centred serif hero; sections in `Frame`s with alternating `tone="muted"` |
| `/twin` | `/live`: left-aligned header with a status dot line ("● Simulated · goes-rush · seed 7"), stat strip of 4 `Stat`s, dark corner-framed panel | The twin replaces the economy map |
| `/decisions` | `/decisions`: list left, anatomy right with numbered panels in dotted frames + bracket id label | Panels: 1 Inputs · 2 Options · 3 Choice · 4 Guardrails · 5 Proof |
| `/whatif` | `/drill` | Injection = drill; amber `est.` tags on outcomes |
| `/proof` | `/proofs` ProofWall | CI rows instead of proof tiles |
| `/ops`, `/berths` | `/fleet`, `/books` tables | Records-table style, sticky first column, card rows at 390 |
| `/containers` | `/check` | One forgiving input that says what it parsed |
| `/vision`, `/how` | `/how` + sponsor pages (FlowDiagram, Criteria) | Module cards with RUNS/SHOWN/ROADMAP tags |
| Header / tour / guide | SiteHeader + ThreatChip, TourBar, PageGuide | HealthChip: "Health 82" (good ≥ 75, warn 50–74, risk < 50), with a word, not only a colour |

## 4. Components
Ported: `ui/*`, `kit` (Section, PageHeader, H2, Panel, btn, LinkButton, DataTag, Stat, EmptyState, ErrorState, Skeleton, Tabs, CodeBlock), `landing/*`, `site/*`, `guide/*`, `vis/*`, PhoneMock. New: `TwinCanvas`, `GhostTwins`, `ConductorQueue`, `DecisionList`, `DecisionAnatomy`, `InjectionCard`, `CompareView`, `CiRow`, `ProofHeadline`, `ShipStrip`, `BerthBoard`, `YardDispatch`, `Lifecycle`, `ContainerCard`, `ModuleCard`, `ArchDiagram`, `IntegrationMap`, `Roadmap`, `HealthChip`.

## 5. Accessibility
Bunker §1.3 applies in full. Plus: the twin has a pause control and a text equivalent (stat strip + ship strip + alerts); the Conductor queue is `aria-live="polite"`; a crane fault alert is `role="alert"`; tables are real `<table>`s; the tour bar is keyboard-operable.
