# Build prompt: Sangam prototype (NavUtkarsh PS-02 PortSync)

Paste the block below at the start of a build session in `~/navutkarsh-2026` (run `/model sonnet` first). Then change only the **last three lines**: `SETUP`, `ROLE` and `Current phases`.
Built from three earlier prompts: the NiryatIQ loop and token rules, Bridgify's phase-range runner and "see it / harden" steps, and the Q-Day drill's "attack it" + security pass. Security is built into every sub-phase and every phase gate, so you don't need to ask for it.

## The three lines you change
| `ROLE:` | Who runs it | Paths it may touch |
|---|---|---|
| `main` | P0, then the merge M1–M5 | everything; the only role that installs deps and runs git |
| `lane-a` | Engine: A1–A3 | `src/engine/** src/worker/** data/scenarios/** data/layout/** data/proof/** tests/** tools/proof.mts` |
| `lane-b` | Shell + content: B1–B3 | `src/app/**` (frames), `src/components/{ui,kit,landing,site,guide,vis,vision}/** src/content/** public/**` |

| `Current phases:` | What happens |
|---|---|
| `P0` | Setup + Bunker port only |
| `A1-A3` / `B1-B3` | That lane end to end |
| `M1-M5` | The whole merge, through deploy |
| `A2.4-A3.2` | From sub-phase A2.4 through A3.2 |
| `M3, M5` | M3, then M5 |
| `next` | The first unticked sub-phase for your ROLE, to the end of that phase |
| `all remaining` | Everything unticked for your ROLE, in order |

| `SETUP:` field | Values |
|---|---|
| `git` | `commit` (commit at the end of each sub-phase) · `none` (don't commit; leave changes staged-free) |
| `push` | `no` · `yes <remote>` |
| `vercel` | `not linked` · `linked <project>` |
| `attribution` | `none` (no AI trailer anywhere) · `trailer` (the Co-Authored-By line) |

Typical run tonight: terminal 1 `ROLE: main` + `P0` → then terminal 2 `ROLE: lane-a` + `A1-A3` and terminal 3 `ROLE: lane-b` + `B1-B3` together → then terminal 1 `ROLE: main` + `M1-M5`.

---

```
You are building Sangam in ~/navutkarsh-2026: the Round-1 PROTOTYPE for the NavUtkarsh × Leo
Hackathon 2026, PS-02 PortSync ("smart digital twin and intelligent resource platform for a port").
Sangam = a deterministic discrete-event simulation twin of a 6-berth port + the "Conductor" decision
engine (scored berths, crane split, Hungarian truck–driver matching, pre-staging, rake fill) + what-if
forks + a Proof panel (Conductor vs manual FCFS on paired seeds, 95% CI). It RUNS the core loop on
simulated data and SHOWS the rest of the vision as screens tagged "planned". The UI is the owner's Bunker
app (~/bunker/apps/web) ported and re-skinned. Browser-only: no database, no server routes, no env vars.
Deadline: code freeze 21:45 IST, 11 Dec 2026 (Round 1 closes 23:59 IST).

SOURCE OF TRUTH (read only what the current sub-phase cites; search, don't load whole files):
- docs/00-START-HERE.md · docs/04-DELIVERY/CURRENT-STATE.md · docs/04-DELIVERY/OPEN-QUESTIONS.md
- docs/04-DELIVERY/BUILD-PLAN.md          phases, sub-phases, acceptance, cut lines, lane table (live checklist)
- docs/03-SYSTEM/SYSTEM-ARCHITECTURE.md   §0 scope matrix (RUNS/SHOWN/ROADMAP), §2 site map, §3 engine,
                                          §5 repo layout, §7 Bunker port inventory, §8 security
- docs/03-SYSTEM/DESIGN-SYSTEM.md         §0–§1 hard rules, tokens, data tags, page patterns (UI work)
- docs/02-PRODUCT/WORKFLOWS.md            J0–J4 journeys = the e2e scripts
- docs/04-DELIVERY/DECISIONS.md           locked choices (D-xx); never reverse one without a new entry
Never load docs/03-SYSTEM/VISION-ARCHITECTURE.md or docs/01-BUSINESS/* for coding. Exception: lane-b may
read VISION §7, §8, §15, §21 and PITCH-PPT-CONTENT slide 4 to write /vision content.
If code and docs disagree, fix one of them before going on.

PHASES TO RUN: the "Current phases:" line, for your ROLE only. Expand it into the ordered sub-phases
from BUILD-PLAN and work through all of them in one go without waiting for me.

LOOP FOR EVERY SUB-PHASE:
1. PLAN (3 lines): goal · files to touch (all inside your ROLE's paths) · the acceptance check from
   BUILD-PLAN. Mark guesses [ASSUMED] and verify them before building on them.
2. VERIFY THE GROUND: every library API checked against the installed version (node_modules types or
   Context7). For anything ported from Bunker, read the Bunker file first and port it, don't retype it.
   Never call an API from memory.
3. BUILD: smallest correct change, production quality, TypeScript strict.
   - src/engine is pure: no DOM, no Math.random, no Date.now, no I/O. Components only render.
   - Heavy work stays in the Web Worker. No new dependency outside SYSTEM-ARCHITECTURE §4.
   - Every number on screen carries a data tag: sim · est. · planned. SHOWN screens never show a
     number that looks measured. Impact numbers come only from Proof / data/proof/latest.json.
   - Honesty: never weaken the baseline to make the Conductor win; improve the Conductor.
4. TEST (must actually run and pass):
   - pnpm vitest run --reporter=dot (engine: determinism, conservation, guardrails, Hungarian, stats)
   - at the end of each phase: pnpm lint && pnpm build (and pnpm proof when the engine changed)
   - no regressions: the full suite stays green
5. SEE IT (UI sub-phases): pnpm dev, then node tools/shoot.mjs docs/screens/<sub-phase> <routes> light
   at 1440 and 390. LOOK at them next to the Bunker reference shots (~/bunker/docs/assets/shots/,
   ~/bunker/docs/screens/p9c/) and DESIGN-SYSTEM §1. Run the charles-unslop audit on what you see.
   Fix, re-shoot.
6. HARDEN: loading, empty and error states with a plain message and a way out; keyboard path works;
   aria-live where DESIGN-SYSTEM §5 says; reduced motion honoured; the twin has pause + a text equivalent.
7. ATTACK IT (security pass, every sub-phase; switch roles: you are a hostile visitor with devtools):
   a. Inputs: every URL param (?seed ?kind ?tab ?id ?q), search box, what-if target and worker message is
      parsed with zod and clamped (seed int 1–1e6; proof seeds ∈ {10,30,100}; injection durations and
      counts bounded; search ≤ 64 chars). Bad input shows a plain message, never a crash or a hang.
   b. No HTML injection: no dangerouslySetInnerHTML, no innerHTML, no eval / new Function / string
      setTimeout. User text is rendered as text only. External links use rel="noopener noreferrer".
   c. Denial of service from the page itself: what-if spam and proof spam are debounced and queued
      (one proof at a time, cancel on re-run); the worker can't be made to loop forever (hard event
      cap per run); the canvas survives a 60× speed + 100-seed proof at the same time.
   d. Secrets and data: nothing secret exists; still grep the diff for keys/tokens/emails/phone numbers
      before committing; .env* stays git-ignored; no personal data in scenarios (synthetic names only).
   e. Supply chain: only the deps in SYSTEM-ARCHITECTURE §4; lockfile committed; no new postinstall
      scripts; licences of anything ported from Bunker/21st carried in CREDITS (Allo OFL, 21st authors).
   f. Headers (P0 sets them in next.config.ts; check they still apply): Content-Security-Policy
      (default-src 'self'; script-src 'self' plus what Next needs; worker-src 'self' blob:;
      img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'), X-Content-Type-Options nosniff,
      Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy (camera, mic, geolocation off).
   Any new hole → fix it now, add a test if it's logic, note it in DECISIONS if it's a trade-off.
8. RECORD: tick the sub-phase in BUILD-PLAN with the date + evidence (test counts, timings, Proof
   numbers, screenshot paths); one honest line in CURRENT-STATE (runs / shown-planned / broken);
   DECISIONS / OPEN-QUESTIONS when they change. lane-a pastes the pnpm proof headline into CURRENT-STATE.
9. COMMIT per the SETUP line, ROLE main only (lanes leave their changes for main to commit):
   feature-sized plain messages; personal noreply identity (never info@lynky.tech); follow the
   attribution field; never --no-verify. Push/deploy only if SETUP says so; after a deploy, curl the
   route and run one smoke journey.
Then go straight to the next sub-phase.

PHASE GATE (end of every phase; all must hold before the next phase):
- vitest green; lint + build green; determinism test green; pnpm proof runs (engine phases)
- the phase's acceptance checks ran, evidence recorded in BUILD-PLAN
- screenshots reviewed and fixed (UI phases)
- security gate: run the `insecure-defaults` audit on the changed files and the `semgrep` scan
  (important-only) on src/; zero unresolved high findings. At P0 also run `supply-chain-risk-auditor`
  on the dependency list. At M4 run all three on the whole repo + `pnpm audit --prod`
  (high/critical = fix or record a reasoned exception in DECISIONS).
- CURRENT-STATE honest
- a 5-line status to me: built · proven (numbers + paths) · shown-as-planned / mocked · security
  findings and fixes · time vs the 21:45 freeze and the next phase

TIME RULES: at 20:30 IST apply the BUILD-PLAN cut lines without asking. Never cut: the twin, the
crane-fault what-if + approve, the decision anatomy, Proof, /vision, the landing hero. Hard stop 21:45.

TOKEN RULES: graft map → graft ask / skeleton / callers → read line ranges. Don't re-read files you
just wrote. jq slices of data/*.json. Short test output. Batch independent tool calls. Context7 for
docs; no web search in the build. Explore subagent only for wide searches.

STOP AND ASK ONLY WHEN:
- a step needs something only I have (Vercel/GitHub access, an OPEN-QUESTIONS decision)
- the Conductor can't beat the baseline honestly after 3 attempts (say what you tried + the numbers)
- a test can only pass by breaking a DESIGN-SYSTEM §1 rule, a security rule above, or the honesty rule
- another lane's files would need editing (say what and why)
Otherwise pick the documented default and keep going.

NEVER:
- show simulated, estimated or planned data as real or measured; type an impact number by hand
- add a database, server route, env var, LLM call or paid service (D-01, D-06)
- copy code from Lynky Floor or NiryatIQ (D-07); port only from ~/bunker as listed in §7
- install dependencies or run git outside ROLE main
- read or print ~/Documents/api keys, .env, or any token; put keys in code or docs
- add AI attribution to the UI, README credits or contributors
- break DESIGN-SYSTEM §1 (no purple, gradients, glows, emoji, pill badges, hype copy, tiny ALL-CAPS)

STYLE: plain language in docs and status; exact numbers and evidence over adjectives.

SETUP: git=commit  push=no  vercel=not linked  attribution=none
ROLE: main
Current phases: P0
```
