---
doc: current-state (what is real, mocked, broken)
last_updated: 2026-12-11
---
# Current state (11 Dec 2026, evening)

**Live:** https://sangam-portsync.vercel.app (Vercel production). Repo: https://github.com/Abhishek222983101/sangam-portsync

| Area | State | Evidence |
|---|---|---|
| Engine (twin, Conductor, baseline, Hungarian, what-if, proof) | REAL (on simulated data) | `pnpm test`: 35 passing; `pnpm proof` |
| Worker + UI wiring | REAL | `tools/e2e.mjs` 20+ checks pass locally and on the live URL |
| Pages: landing, twin, decisions, what-if, proof, ops, berths, containers, vision, how | REAL | screenshots in `docs/screens/` |
| Judge tour (7 stops, deep links) | REAL | e2e walks all stops to `/proof` |
| Proof numbers | REAL (simulated days) | `data/proof/latest.json`, 30 seeds; headline: turnaround 81.5 → 65.0 min (−16.6, 95% range −18.3 to −14.9); crane idle 50.6 → 31.8 %; truck idle is 7 pts WORSE under the Conductor |
| Forecasts, predictive maintenance, IoT, PCS1x/Sagar Setu/ICEGATE/FOIS, driver app, language-model explainer | NOT BUILT: shown as `planned` | `/vision` |
| Two mini twins in the what-if compare | NOT BUILT (KPI deltas shown; two replay twins are on /proof) | |

## Known limits [OBSERVED]
- All moves are discharge moves; yard fill stays about 19%, so yard congestion rarely bites.
- `weather_stop` re-plan is nearly a no-op (the Conductor has no lever while every crane is paused). The card says so.
- Fuel gap is partly mechanical (baseline detours); treat as simulation output.
- Conductor lending of B6 (maintenance) cranes to B5 is allowed.
- Security: strict CSP, no server routes, URL params and worker messages validated, `pnpm audit --prod` clean, semgrep clean.

## 11 Dec, 23:00 update [OBSERVED]
- Landing: new scroll-driven "How it works" (`components/landing/LoopScroll.tsx`, 5 steps, sticky diagram labelled example), staggered scroll-in on Why now and One rule, growing turnaround bars (`InView.tsx`). Deployed; e2e 21/21 on the production build.
- Demo video: `video/out/sangam-demo.mp4` (3:39.8, 1080p, -14 LUFS), copy at `~/Downloads/Sangam_Demo_Video.mp4`. AI voice (Fish TTS). Plan and rebuild steps in `video/README.md`.
