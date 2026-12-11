"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { CornerFrame } from "@/components/ui/CornerFrame";
import { DataTag, PageHeader, Section, Segmented, Panel, btn } from "@/components/kit";
import { INJECTIONS } from "@/components/whatif/WhatIf";
import { StatusPill, kindLabel } from "@/components/conductor/DecisionAnatomy";
import { sim } from "@/lib/sim";
import { clock } from "@/lib/format";
import { seedParam } from "@/lib/params";
import { useSim } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ShipStrip, StatStrip } from "./Readouts";
import { TwinCanvas, type Pick } from "./TwinCanvas";

export function TwinPage() {
  const sp = useSearchParams();
  const { frame, snap, decisions, pulses, running, speed, policy, seed, status, error } = useSim();
  const [pick, setPick] = useState<Pick | null>(null);
  const qSeed = seedParam.parse(sp.get("seed") ?? undefined);
  useEffect(() => { if (sp.get("seed") && qSeed !== useSim.getState().seed) sim.newDay(qSeed); }, [qSeed, sp]);
  const pending = useMemo(() => decisions.filter((d) => d.status === "pending"), [decisions]);
  const recent = useMemo(() => decisions.filter((d) => d.status !== "pending").slice(0, 4), [decisions]);
  const detail = useMemo(() => {
    if (!pick || !snap) return null;
    const s = snap;
    if (pick.kind === "ship") { const x = s.ships.find((q) => q.id === pick.id); return x && `${x.name} · ${x.id} · priority ${x.priority} · ${x.lengthM} m, draft ${x.draftM} m · ${x.state}${x.berthId ? " at " + x.berthId : ""} · ${x.movesDone}/${x.movesTotal} moves`; }
    if (pick.kind === "berth") { const x = s.berths.find((q) => q.id === pick.id); return x && `${x.id} · ${x.status} · ${x.lengthM} m, max draft ${x.maxDraftM} m${x.shipId ? " · ship " + x.shipId : ""}`; }
    if (pick.kind === "crane") { const x = s.cranes.find((q) => q.id === pick.id); return x && `${x.id} · ${x.state.replace("_", " ")} · berth ${x.berthId} (home ${x.homeBerth}) · ${x.movesDone} moves`; }
    if (pick.kind === "yard") { const x = s.yard.find((q) => q.id === pick.id); return x && `${x.id} · ${x.kind} · ${x.used} of ${x.capacity} TEU`; }
    if (pick.kind === "rake") { const x = s.rakes.find((q) => q.id === pick.id); return x && `${x.id} to ${x.destination} · ${x.loaded}/${x.capacity} TEU · ${x.atRisk ? "at risk" : x.state}`; }
    return null;
  }, [pick, snap]);

  return (
    <>
      <PageHeader eyebrow="Live twin" title="The port, live.">
        A simulated six-berth container port. Press Run the day, switch between manual rules and the Conductor, and break something.
      </PageHeader>
      <Section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="inline-flex items-center gap-2 font-mono text-[12.5px] text-muted-foreground"><span className={cn("size-1.5 rounded-full", running ? "pulse-dot bg-signal" : "bg-ink/30")} />{running ? "running" : "paused"} · goes-rush · seed {seed} · {frame ? clock(frame.t) : "06:00"}{frame?.done ? " · day complete" : ""}</p>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => (running ? sim.pause() : sim.play())} disabled={status !== "ready" || frame?.done} className={cn(btn.primary, "gap-2")}>{running ? <><Pause className="size-4" aria-hidden />Pause</> : <><Play className="size-4" aria-hidden />Run the day</>}</button>
            <button onClick={() => sim.step()} disabled={running} aria-label="Step 10 seconds" className={cn(btn.secondary, "px-3")}><SkipForward className="size-4" aria-hidden /></button>
            <button onClick={() => sim.reset()} aria-label="Reset the day" className={cn(btn.secondary, "px-3")}><RotateCcw className="size-4" aria-hidden /></button>
            <Segmented label="Speed" value={speed} onChange={(v) => sim.speed(v)} options={[{ id: 60, label: "1 min/s" }, { id: 300, label: "5 min/s" }, { id: 900, label: "15 min/s" }]} />
            <Segmented label="Plan" value={policy} onChange={(v) => sim.policy(v)} options={[{ id: "baseline", label: "Manual" }, { id: "conductor", label: "Conductor" }]} />
          </div>
        </div>
        {status === "error" && <p className="mb-4 rounded-lg border border-warn/40 bg-warn-soft px-4 py-3 text-[14px] text-warn">The simulation could not start: {error}. Reload the page.</p>}
        <StatStrip frame={frame} />
        <div className="mt-5">
          <CornerFrame tone="dark" label="port twin · simulated" dots={false} className="overflow-hidden rounded-lg">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-5 pb-1 pt-10 font-mono text-[11.5px] text-white/60 md:pt-4" aria-hidden>
              <span><i className="mr-1.5 inline-block size-2 rounded-sm bg-[#e7e9ee]/60" />ship</span><span><i className="mr-1.5 inline-block size-2 rounded-sm bg-[#3fb68b]" />working / loaded</span><span><i className="mr-1.5 inline-block size-2 rounded-sm bg-[#e0a43a]" />waiting</span><span><i className="mr-1.5 inline-block size-2 rounded-sm bg-[#f0675b]" />fault / full</span><span><i className="mr-1.5 inline-block size-2 rounded-full bg-[#5b78ff]" />Conductor decision</span>
            </div>
            <TwinCanvas frame={frame} pulses={pulses} selected={pick} onPick={setPick} className="p-3 md:p-5" />
          </CornerFrame>
          {detail && <p className="mt-2 rounded-lg border border-hairline bg-surface px-4 py-2.5 font-mono text-[12.5px]" role="status">{detail} <button className="ml-2 text-signal underline underline-offset-4" onClick={() => setPick(null)}>close</button></p>}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
          <Panel title="Break something" right={<DataTag kind="sim" />}>
            <p className="mb-3 text-[14px] text-muted-foreground">Each button forks the port, runs it two ways for the next hour, and raises a card for you to approve.</p>
            <div className="grid grid-cols-2 gap-2">
              {INJECTIONS.map((i) => (
                <button key={i.kind} onClick={() => sim.inject(i.def)} disabled={!frame || frame.t < 300 || frame.done} title={i.what} className="inline-flex h-11 items-center gap-2 rounded-[3px] border border-hairline-strong bg-surface px-3 text-[13.5px] transition-colors hover:border-ink/40 disabled:opacity-50"><i.icon className="size-4 shrink-0 text-muted-foreground" aria-hidden /><span className="truncate">{i.title}</span></button>
              ))}
            </div>
            {(!frame || frame.t < 300) && <p className="mt-3 font-mono text-[11.5px] text-muted-foreground">Run the day for a few minutes first. <Link href="/whatif" className="text-signal underline underline-offset-4">Or open the lab</Link></p>}
          </Panel>
          <Panel title={<span>Conductor queue <span className="ml-1 font-mono text-[12px] text-muted-foreground">{pending.length} need approval</span></span>} right={<Link href="/decisions" className="text-[13px] text-signal underline-offset-4 hover:underline">All decisions</Link>}>
            <ul className="grid gap-2" aria-live="polite">
              {[...pending, ...recent].slice(0, 5).map((d) => (
                <li key={d.id}><Link href={`/decisions?id=${d.id}`} className={cn("block rounded-md border p-3 transition-colors hover:border-hairline-strong", d.status === "pending" ? "border-warn/50 bg-warn-soft" : "border-hairline")}>
                  <div className="flex items-center justify-between gap-2"><span className="font-mono text-[11.5px] text-muted-foreground">{d.id} · {kindLabel(d.kind)} · {clock(d.t)}</span><StatusPill s={d.status} /></div>
                  <p className="mt-1 text-[14px] leading-snug">{d.title}</p></Link></li>
              ))}
              {!pending.length && !recent.length && <li className="rounded-md border border-dashed border-hairline-strong px-3 py-6 text-center text-[14px] text-muted-foreground">Decisions appear here as the Conductor plans.</li>}
            </ul>
          </Panel>
        </div>
        <div className="mt-8"><h2 className="mb-3 text-[16px] font-medium">Ships <span className="ml-2 font-mono text-[12px] font-normal text-muted-foreground">same data as the picture, as text</span></h2><ShipStrip frame={frame} onPick={(id) => setPick({ kind: "ship", id })} selectedId={pick?.kind === "ship" ? pick.id : undefined} /></div>
      </Section>
    </>
  );
}
