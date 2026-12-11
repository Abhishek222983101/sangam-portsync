"use client";
/* The same seeded day under both plans, in step, on the main thread (the engine is pure, so two runs are cheap). */
import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { CornerFrame } from "@/components/ui/CornerFrame";
import { TwinCanvas } from "@/components/twin/TwinCanvas";
import { createRun, getFrame, runUntil, type Run } from "@/engine";
import type { Frame } from "@/engine/types";
import { clock, num } from "@/lib/format";
import { btn } from "@/components/kit";
import { cn } from "@/lib/utils";

const SEED = 1, SPEED = 300;
export function GhostTwins() {
  const runs = useRef<{ a: Run; b: Run } | null>(null);
  const [frames, setFrames] = useState<{ a: Frame; b: Frame } | null>(null);
  const [playing, setPlaying] = useState(false);
  const t = useRef(0);
  const init = () => { runs.current = { a: createRun(SEED, "baseline"), b: createRun(SEED, "conductor") }; t.current = 0; setFrames({ a: getFrame(runs.current.a), b: getFrame(runs.current.b) }); };
  useEffect(() => { init(); }, []);
  useEffect(() => {
    if (!playing) return;
    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      const r = runs.current; if (!r) return;
      t.current += ((now - last) / 1000) * SPEED; last = now;
      runUntil(r.a, t.current); runUntil(r.b, t.current);
      const fa = getFrame(r.a), fb = getFrame(r.b);
      setFrames({ a: fa, b: fb });
      if (fa.done && fb.done) { setPlaying(false); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  const col = (f: Frame | undefined, name: string, tone: string) => (
    <div>
      <div className="mb-2 flex items-center justify-between"><p className={cn("font-mono text-[12.5px]", tone)}>{name}</p>{f && <p className="font-mono text-[12px] text-muted-foreground tabular">{f.kpi.shipsWaiting} waiting · {f.kpi.shipsDone} done · crane idle {num(f.kpi.craneIdlePct)}%</p>}</div>
      <CornerFrame tone="dark" label={name.toLowerCase()} dots={false} className="overflow-hidden rounded-lg"><TwinCanvas frame={f ?? null} compact className="p-2" label={`${name}, seed ${SEED}`} /></CornerFrame>
    </div>
  );
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button onClick={() => setPlaying((p) => !p)} className={cn(btn.primary, "gap-2")}>{playing ? <><Pause className="size-4" aria-hidden />Pause</> : <><Play className="size-4" aria-hidden />Replay seed {SEED}</>}</button>
        <button onClick={() => { setPlaying(false); init(); }} aria-label="Restart" className={cn(btn.secondary, "px-3")}><RotateCcw className="size-4" aria-hidden /></button>
        <p className="font-mono text-[12.5px] text-muted-foreground">{frames ? clock(frames.a.t) : "06:00"} · {SPEED}× · same seed, same ships</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">{col(frames?.a, "Manual", "text-muted-foreground")}{col(frames?.b, "Conductor", "text-signal")}</div>
    </div>
  );
}
