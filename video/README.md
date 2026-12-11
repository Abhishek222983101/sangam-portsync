# Sangam demo video

The Round-1 demo video for NavUtkarsh × Leo Hackathon 2026, PS-02 PortSync. It is a narrated walkthrough: problem, idea, deck, live prototype, proof and roadmap, in about 3 min 40 s.

- **Watch:** https://youtu.be/gtF9zCbHehM
- **Output:** `out/sangam-demo.mp4` (1920×1080, H.264, AAC). A copy goes to `~/Downloads/Sangam_Demo_Video.mp4`.
- **Voice:** Fish Audio TTS, voice "Soham, Indian 21y" (`e521dc95605c4a8b9e9a5a1b7af7b894`), model `s2.1-pro-free`. The best of 2 takes per line, scored by Whisper.
- **Footage:** real recordings of https://sangam-portsync.vercel.app made with Playwright (`../tools/record-clips.mjs`). The deck slides come from `paradigm-Samgam.pptx`.
- **Edit:** Remotion 4, in the site's own look: light dotted canvas, Bunker blue `#1D3CFF`, Instrument Serif, IBM Plex Mono and Allo.

## The narrative (why this shape)

Short-form explainers that hold attention follow the same order: one concrete moment, then why it happens, then a number, then the fix, then proof. We follow that order. Each beat gets one idea, one sentence and one picture. Each line also explains the term it introduces, so no hard word is left hanging.

| # | Chapter | Time | Voice (summary) | Picture |
|---|---|---|---|---|
| 1 | The problem | 0:00–0:23 | A ship waits at anchor at 6 am while half the cranes are idle, because four plans never meet | A quay diagram whose idle cranes turn grey; four "plan" cards scatter with broken links |
| 2 | The number | 0:23–0:40 | 49 h average vs 27 h at the best port, so the gap is in the handoffs | Bars that count up, the Lok Sabha source chip, then "The handoffs" underlined |
| 3 | The PS | 0:40–0:52 | PS-02 PortSync, keeping berth, crane, truck, yard and rail in sync | A quote card where each keyword lights as it is spoken |
| 4 | Our answer | 0:52–0:56 | "So we built Sangam." | Logo reveal and tagline |
| 5 | How it works | 0:56–1:26 | Sense → simulate → decide → prove → act; silos vs handoffs; the one rule | Deck slides 3 and 4 with a gentle camera and blue highlight boxes; the one-rule title card |
| 6 | Live prototype | 1:26–2:56 | Landing, the twin, the crane fault, decision anatomy, ops, container search, proof | One browser window with real clips, crossfades, a step rail and step titles |
| 7 | Proof | 2:56–3:13 | Turnaround 81.5 → 65.0 min, crane idle 50.6 → 31.8 %, truck idle worse and shown | Three stat cards; the worse one is red |
| 8 | What's next | 3:13–3:29 | Real data → shadow pilot → driver app → Vadhavan | Roadmap nodes that light on the spoken word |
| 9 | Close | 3:29–3:40 | Tagline and link | End card with the URL, repo, event and "simulated data" note |

**Pacing rules applied:**
- There are no silent stretches. Gaps are 0.34 s inside a scene and 0.75–1.7 s at scene changes, so the voice breathes.
- Each scene fades out over 12 frames while the next springs in. Clips crossfade over 14 frames. A soft air swish marks each new section.
- There are no aggressive zooms on the UI. The camera pushes at most 1.05× on product footage, so the whole page stays readable.
- Captions come from the script's spelling, timed to the voice word by word.
- The music bed is original, synthesised in `tools/music.py`. It ducks under the voice, and the mix is mastered to -14 LUFS.

## Files

```
script.json         23 lines: text (what TTS reads, with phonetic "Sungum"), check, caption
tools/tts.py        Fish API call (reads the key file, never prints it)
tools/takes.py      best-of-N takes per line, scored by Whisper
tools/timeline.py   trims, gaps → public/vo.wav + src/timeline.json
tools/music.py      score + swishes + ducking → public/mix.wav
tools/stills.mjs    review stills before the full render
src/                Remotion: theme, parts, scenes/{Story,Middle,Demo,End}.tsx
public/rec/         product clips (git-ignored; re-record with ../tools/record-clips.mjs)
public/deck/        slides 2–5 of the deck as JPEG
```

## Rebuild

```bash
cd video
HF_HUB_OFFLINE=1 ~/niryatiq-video/.venv/bin/python tools/takes.py 2 L01 ... L23   # voice
HF_HUB_OFFLINE=1 ~/niryatiq-video/.venv/bin/python tools/timeline.py
~/niryatiq-video/.venv/bin/python tools/music.py
(cd .. && node tools/record-clips.mjs)                                            # footage
node tools/stills.mjs && npx remotion render src/index.ts Main out/sangam-demo.mp4 --concurrency=10 --crf=20
```

## Honest notes
- The voice is AI (Fish TTS). If the organisers want a team member's own voice, record the 23 lines from `script.json` and drop the wavs into `vo/`. Then rerun `timeline.py`, `music.py` and the render; every visual re-times itself.
- All port numbers in the demo are simulated, and the end card says so.
