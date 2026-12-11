"use client";
import { useState } from "react";
import { Check, X, Sparkles } from "lucide-react";
import { DataTag } from "@/components/kit";
import { clock, num } from "@/lib/format";
import type { Decision } from "@/engine/types";
import { cn } from "@/lib/utils";

const KIND: Record<Decision["kind"], string> = { berth: "Berth", crane: "Cranes", truck_batch: "Trucks and drivers", yard: "Yard", dispatch: "Dispatch", replan: "Re-plan" };
export const kindLabel = (k: Decision["kind"]) => KIND[k];

/** One numbered panel in the Bunker decision anatomy: dotted frame, step chip, bracket label. */
function P({ n, title, children, className }: { n: number; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("relative rounded-lg border border-dashed border-hairline-strong bg-surface p-4 md:p-5", className)}>
      <header className="mb-3 flex items-center gap-2.5"><span className="grid size-6 place-items-center rounded-full border border-hairline-strong font-mono text-[12px]">{n}</span><h3 className="text-[15px] font-medium">{title}</h3></header>
      {children}
    </section>
  );
}

export function DecisionAnatomy({ d, onApprove, onOverride }: { d: Decision; onApprove?: () => void; onOverride?: (reason: string) => void }) {
  const [reason, setReason] = useState("Operator knows something the plan does not");
  const [overriding, setOverriding] = useState(false);
  const max = Math.max(1, ...d.options.map((o) => (o.feasible ? o.score : 0)));
  return (
    <article className="grid gap-3" aria-label={`Decision ${d.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-mono text-[12px] text-muted-foreground">[ {d.id} · {KIND[d.kind]} · {clock(d.t)} ]</p><h2 className="mt-1 text-[22px] font-medium leading-tight">{d.title}</h2></div>
        <StatusPill s={d.status} />
      </div>
      <P n={1} title="Inputs">
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">{d.inputs.map((i) => <div key={i.label} className="flex items-baseline justify-between gap-3 border-b border-hairline pb-1.5 text-[14px]"><dt className="text-muted-foreground">{i.label}</dt><dd className="font-mono tabular">{i.value}{i.unit ? ` ${i.unit}` : ""}</dd></div>)}</dl>
      </P>
      <P n={2} title="Options considered">
        <ul className="grid gap-2.5">
          {d.options.map((o) => (
            <li key={o.label} className={cn("rounded-md border p-3", o.chosen ? "border-signal/50 bg-brand-soft" : "border-hairline", !o.feasible && "opacity-80")}>
              <div className="flex items-center justify-between gap-3 text-[14px]"><span className="font-medium">{o.label}{o.chosen && <span className="ml-2 font-mono text-[11px] text-signal">chosen</span>}</span>
                {o.feasible ? <span className="font-mono tabular text-[13px]">{num(o.score, 1)}</span> : <span className="inline-flex items-center gap-1 font-mono text-[12px] text-risk"><X className="size-3.5" aria-hidden />rejected</span>}</div>
              {o.feasible ? <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden><div className={cn("h-full rounded-full", o.chosen ? "bg-brand" : "bg-ink/30")} style={{ width: `${Math.max(4, (o.score / max) * 100)}%` }} /></div> : null}
              {o.why && <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">{o.why}</p>}
            </li>
          ))}
        </ul>
      </P>
      <P n={3} title="Choice"><p className="text-[16px] font-medium">{d.choice.label}</p><p className="mt-1.5 text-[15px] leading-6 text-muted-foreground">{d.choice.reason}</p>
        <div className="mt-4 rounded-md border border-dashed border-hairline-strong p-3"><p className="flex items-center gap-2 font-mono text-[11.5px] text-muted-foreground"><Sparkles className="size-3.5" aria-hidden /> Explain in plain words <DataTag kind="planned" /></p><p className="mt-1 text-[13px] leading-5 text-muted-foreground">A language model will answer follow-up questions from this decision log. It will explain, never decide. Today the reason above is a template.</p></div>
      </P>
      <P n={4} title="Guardrails">
        <ul className="grid gap-2">{d.guardrails.map((g) => <li key={g.rule} className="flex items-start gap-2.5 text-[14.5px]">{g.passed ? <Check className="mt-1 size-4 shrink-0 text-good" strokeWidth={2.25} aria-label="passed" /> : <X className="mt-1 size-4 shrink-0 text-risk" strokeWidth={2.25} aria-label="failed" />}<span><span className="font-medium">{g.rule}</span>{g.note && <span className="text-muted-foreground"> · {g.note}</span>}</span></li>)}</ul>
      </P>
      <P n={5} title="Proof">
        <p className="text-[15px] leading-6"><span className="font-mono text-[26px] tabular">{d.proof.minutesSaved >= 0 ? "−" : "+"}{num(Math.abs(d.proof.minutesSaved), 1)} min</span> <span className="text-muted-foreground">over the next {d.proof.horizonMin} min, against what manual rules would have done.</span></p>
        <p className="mt-2 flex items-center gap-2 font-mono text-[12px] text-muted-foreground"><DataTag kind="est" /> ghost run, seed {d.proof.seed}. The full test is on the Proof page.</p>
      </P>
      {(d.status === "pending") && (
        <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-2 rounded-lg border border-hairline-strong bg-surface/95 p-3 shadow-[0_8px_24px_rgb(9_9_11/0.08)] backdrop-blur">
          {overriding ? (
            <>
              <label className="sr-only" htmlFor="ov">Reason for override</label>
              <select id="ov" value={reason} onChange={(e) => setReason(e.target.value)} className="h-11 min-w-0 flex-1 rounded-[3px] border border-hairline-strong bg-surface px-3 text-[14px]">
                {["Operator knows something the plan does not", "Safety call on the quay", "Customer commitment", "Equipment not as modelled"].map((r) => <option key={r}>{r}</option>)}
              </select>
              <button onClick={() => { onOverride?.(reason); setOverriding(false); }} className="inline-flex h-11 items-center rounded-[3px] bg-ink px-4 text-[14px] font-medium text-bg">Record override</button>
              <button onClick={() => setOverriding(false)} className="h-11 px-3 text-[14px] text-muted-foreground">Cancel</button>
            </>
          ) : (
            <>
              <button onClick={onApprove} className="inline-flex h-11 items-center gap-2 rounded-[3px] bg-brand px-5 text-[14px] font-medium text-brand-ink hover:bg-brand-hover active:scale-[0.98]"><Check className="size-4" aria-hidden />Approve plan</button>
              <button onClick={() => setOverriding(true)} className="inline-flex h-11 items-center rounded-[3px] border border-hairline-strong px-4 text-[14px] hover:border-ink/40">Override…</button>
              <p className="ml-auto text-[13px] text-muted-foreground">Sangam recommends. You decide.</p>
            </>
          )}
        </div>
      )}
      {d.status === "overridden" && <p className="rounded-md border border-warn/40 bg-warn-soft px-3 py-2 text-[14px] text-warn">Overridden by the operator{d.overrideReason ? `: ${d.overrideReason}` : ""}. Recorded in the audit log.</p>}
    </article>
  );
}

export function StatusPill({ s }: { s: Decision["status"] }) {
  const m = { auto: ["auto", "border-hairline-strong text-muted-foreground"], pending: ["needs approval", "border-warn text-warn"], approved: ["approved", "border-good text-good"], overridden: ["overridden", "border-risk text-risk"] }[s];
  return <span className={cn("inline-flex whitespace-nowrap rounded-sm border px-2 font-mono text-[11.5px] leading-6", m[1])}>{m[0]}</span>;
}
