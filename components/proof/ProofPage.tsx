"use client";
import { useEffect } from "react";
import { PageHeader, Section, Segmented, EmptyState, Panel, DataTag } from "@/components/kit";
import { sim } from "@/lib/sim";
import { useSim } from "@/lib/store";
import type { ProofResult } from "@/engine/types";
import { CiRow, ProofHeadline, ProofLegend } from "./Proof";
import { GhostTwins } from "./GhostTwins";
import { useState } from "react";

export function ProofPage({ initial }: { initial: ProofResult | null }) {
  const { proof, proofProgress } = useSim();
  const [n, setN] = useState<10 | 30 | 100>(30);
  const shown = proof ?? initial;
  useEffect(() => () => sim.cancelProof(), []);
  return (
    <>
      <PageHeader eyebrow="Proof" title="Don’t trust the demo. Trust the test.">The same simulated days, run under today’s manual rules and under the Conductor. More days means tighter ranges.</PageHeader>
      <Section>
        {shown ? <ProofHeadline proof={shown} /> : <EmptyState title="Run the proof">Pick a number of days and run it. It takes a few seconds and runs in the background.</EmptyState>}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3"><Segmented label="Days to simulate" value={n} onChange={setN} options={[10, 30, 100].map((x) => ({ id: x as 10 | 30 | 100, label: `${x} days` }))} />
            <button onClick={() => (proofProgress != null ? sim.cancelProof() : sim.proof(n))} className="inline-flex h-11 items-center rounded-[3px] bg-brand px-5 text-[14px] font-medium text-brand-ink hover:bg-brand-hover">{proofProgress != null ? "Cancel" : "Run the proof"}</button></div>
          <ProofLegend />
        </div>
        {proofProgress != null && <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={Math.round(proofProgress * 100)} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-brand transition-[width]" style={{ width: `${Math.round(proofProgress * 100)}%` }} /></div>}
        {shown && <div className="mt-6 rounded-lg border border-hairline bg-surface px-5 pb-1 pt-2">{shown.kpis.map((k) => <CiRow key={k.key} k={k} />)}</div>}
        {shown && <p className="mt-3 font-mono text-[12px] text-muted-foreground">{shown.seeds} days · simulated, not measured at a real port {shown.generatedAt ? `· generated ${shown.generatedAt.slice(0, 10)}` : ""}</p>}
        <div className="mt-12"><h2 className="font-display text-[30px] leading-tight md:text-[40px]">The same day, side by side.</h2><p className="mt-2 max-w-[58ch] text-[15px] leading-7 text-muted-foreground">Seed 1 under manual rules and under the Conductor, in step. Watch the left queue grow.</p><div className="mt-6"><GhostTwins /></div></div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <Panel title="What the baseline is"><p className="text-[14.5px] leading-6 text-muted-foreground">First come, first served: the first ship takes the first berth that fits, cranes are split evenly, the nearest free truck takes the next box. It is written to match what a busy planner does by hand, and it is never weakened to make us look better.</p></Panel>
          <Panel title="How the range is computed"><p className="text-[14.5px] leading-6 text-muted-foreground">For each seed, both plans run the same day. We take the difference, then the mean and a 95% t-interval over seeds. If a range includes zero, the page says so.</p></Panel>
          <Panel title="What this does not prove"><p className="text-[14.5px] leading-6 text-muted-foreground">It is a model of a port, not a port. The next step is shadow mode at a real terminal, where these numbers get checked against reality. <DataTag kind="planned" /></p></Panel>
        </div>
      </Section>
    </>
  );
}
