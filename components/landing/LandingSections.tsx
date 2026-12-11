"use client";

import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Marquee } from "@/components/ui/marquee";
import { Eyebrow } from "./Frame";
import { DataTag, ProofChip, Stat, btn } from "@/components/kit";
import { DotGrid } from "@/components/ui/DotGrid";
import { FAQ } from "@/content/faq";
import { SCOPE, USED_BUILT, USED_PLANNED } from "@/content/landing";
import type { ProofResult } from "@/engine/types";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { GrowBar, InView } from "./InView";

export function SectionHead({ eyebrow, title, sub, center }: { eyebrow: string; title: string; sub?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-[900px] text-center" : "max-w-[900px]"}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="h-lg text-balance">{title}</h2>
      {sub && <p className={"lead mt-5 max-w-[48ch] " + (center ? "mx-auto" : "")}>{sub}</p>}
    </div>
  );
}

/* ---------------- why now: two facts, each with its source ---------------- */
export function WhyNow() {
  return (
    <div>
      <SectionHead eyebrow="Why now" title="The gap is coordination, and a new port is coming." />
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <InView i={0} className="flex"><Fact
          bars={[["All major ports", 100, "bg-ink"], ["JNPA", 56.2, "bg-signal"]]}
          big="48.84 h" tag="All major ports, FY26" vs="JNPA, the best: 27.43 h"
          text="Average time to turn a ship around at India's major ports. The best port in the country does it in a little over half that. The difference is not cranes or concrete: it is how berth, crane, truck, yard and rail are planned."
          href="https://www.pib.gov.in/PressReleasePage.aspx?PRID=2296102" label="Lok Sabha Q.3331, 7 Aug 2026"
        /></InView>
        <InView i={1} className="flex"><Fact
          big="₹76,220 cr" tag="Vadhavan, Palghar" vs="298 million tonnes a year"
          text="A new major port is planned in Palghar district, the same district as Boisar, with the first phase targeted for 2030. A port built from scratch can run on a live twin from its first day."
          href="https://www.pib.gov.in/PressReleasePage.aspx?PRID=2294245" label="PIB, 4 Aug 2026"
        /></InView>
      </div>
    </div>
  );
}
function Fact({ big, tag, vs, text, href, label, bars }: { big: string; tag: string; vs: string; text: string; href: string; label: string; bars?: [string, number, string][] }) {
  return (
    <figure className="relative flex w-full flex-col justify-between rounded-2xl border border-hairline-strong bg-surface p-6 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-ink/30 md:p-8">
      <div>
        <p className="font-mono text-[13px] text-muted-foreground">{tag}</p>
        <p className="font-display mt-3 text-[64px] leading-none tabular md:text-[84px]">{big}</p>
        <p className="mt-2 font-mono text-[14px] text-stamp">{vs}</p>
        {bars && <div className="mt-5 grid gap-2.5">{bars.map(([k, v, c], i) => <div key={k} className="grid grid-cols-[120px_1fr] items-center gap-3 font-mono text-[12px] text-muted-foreground"><span>{k}</span><GrowBar pct={v} className={c} delay={0.2 + i * 0.25} /></div>)}</div>}
        <p className="mt-5 text-[17px] leading-[1.6] text-muted-ink">{text}</p>
      </div>
      <figcaption className="mt-6"><ProofChip href={href} label={label} /></figcaption>
    </figure>
  );
}

/* ---------------- marquee: what it runs on ---------------- */
export function UsedMarquee() {
  const chip = (n: string, planned: boolean) => (
    <span key={n} className={cn("inline-flex items-center rounded-full border px-3.5 py-1.5 font-mono text-[12.5px] whitespace-nowrap", planned ? "border-dashed border-hairline-strong text-muted-foreground" : "border-hairline bg-surface")}>{n}</span>
  );
  return (
    <section aria-label="What Sangam is built with" className="border-t border-hairline">
      <div className="mx-auto flex w-full max-w-[1200px] items-center gap-6 border-x border-hairline py-5 pl-5 md:pl-10">
        <p className="hidden shrink-0 text-[13px] text-muted-foreground md:block">Runs today · <span className="text-muted-foreground/70">dashed = planned</span></p>
        <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <Marquee pauseOnHover className="[--duration:46s] [--gap:0.75rem] p-0">
            {USED_BUILT.map((n) => chip(n, false))}
            {USED_PLANNED.map((n) => chip(n, true))}
          </Marquee>
        </div>
      </div>
    </section>
  );
}

/* ---------------- proof strip: numbers come from the test run, never typed ---------------- */
export function ProofStrip({ proof }: { proof: ProofResult | null }) {
  const k = (key: string) => proof?.kpis.find((x) => x.key === key);
  const turn = k("turnaroundMin"), idle = k("craneIdlePct"), wait = k("anchorageWaitMin"), co2 = k("co2Kg");
  const fmt = (x: ReturnType<typeof k>, unit: string, d = 1) => x ? `${x.diff.mean > 0 ? "+" : "−"}${num(Math.abs(x.diff.mean), d)} ${unit}` : "…";
  const sub = (x: ReturnType<typeof k>, what: string) => x ? `${what}. 95% range ${num(x.diff.ci95[0], 1)} to ${num(x.diff.ci95[1], 1)}.` : "Run the proof to fill this in.";
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <Stat label="Ship turnaround" value={fmt(turn, "min")} sub={sub(turn, "vs manual, per ship")} tag={<DataTag kind="sim" />} href="/proof" />
        <Stat label="Anchorage wait" value={fmt(wait, "min")} sub={sub(wait, "vs manual, per ship")} tag={<DataTag kind="sim" />} href="/proof" />
        <Stat label="Crane idle" value={fmt(idle, "pts")} sub={sub(idle, "share of crane time")} tag={<DataTag kind="sim" />} href="/proof" />
        <Stat label="CO₂ per day" value={fmt(co2, "kg", 0)} sub={sub(co2, "from trucks, fuel × 2.68")} tag={<DataTag kind="sim" />} href="/proof" />
      </div>
      <p className="mt-4 font-mono text-[12px] text-muted-foreground">{proof ? `${proof.seeds} simulated days, same seed under both plans. Simulated, not measured at a real port.` : "Proof has not been generated yet."}</p>
    </div>
  );
}

/* ---------------- the one rule ---------------- */
export function OneRule() {
  return (
    <div>
      <SectionHead eyebrow="The one rule" title="Solvers decide. The operator has the last word." />
      <div className="mt-10 grid items-stretch gap-3 md:mt-14 md:grid-cols-[1fr_auto_1.2fr_auto_1fr] md:gap-0">
        <InView i={0} className="flex [&>*]:w-full"><RuleCard n="1" title="Models predict" lines={["ETA, fault risk, dwell", "Always with a range", "Never act alone"]} /></InView>
        <Wire />
        <InView i={1} className="flex [&>*]:w-full"><div className="rounded-lg border border-signal/40 bg-brand-soft p-6 shadow-[0_0_0_4px_var(--brand-soft)]">
          <p className="font-mono text-[14px] text-signal">2 · solvers decide</p>
          <ul className="mt-3 grid gap-3 text-[17px]">
            {[["Berth and cranes", "scored, rules first"], ["Trucks and drivers", "matched together"], ["Every plan", "tested on a ghost port"]].map(([a, b]) => (
              <li key={a} className="flex items-baseline gap-2"><span className="size-1.5 shrink-0 translate-y-[-2px] bg-signal" /><span><b className="font-medium">{a}</b> <span className="text-muted-foreground">{b}</span></span></li>
            ))}
          </ul>
        </div></InView>
        <Wire />
        <InView i={2} className="flex [&>*]:w-full"><div className="rounded-lg border border-hairline bg-surface p-6">
          <p className="font-mono text-[14px] text-muted-foreground">3 · the operator</p>
          <ul className="mt-3 grid gap-3 text-[17px]">
            <li className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-good" strokeWidth={2.25} /> Approves or overrides</li>
            <li className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-good" strokeWidth={2.25} /> Sees every reason</li>
            <li className="flex gap-2"><X className="mt-1 size-4 shrink-0 text-risk" strokeWidth={2.25} /> Sangam never writes to equipment</li>
            <li className="flex gap-2"><X className="mt-1 size-4 shrink-0 text-risk" strokeWidth={2.25} /> A language model never decides</li>
          </ul>
        </div></InView>
      </div>
    </div>
  );
}
function RuleCard({ n, title, lines }: { n: string; title: string; lines: string[] }) {
  return (
    <div className="rounded-lg border border-hairline bg-surface p-6">
      <p className="font-mono text-[14px] text-muted-foreground">{n} · {title.toLowerCase()}</p>
      <ul className="mt-3 grid gap-3 text-[17px]">{lines.map((l) => <li key={l} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-good" strokeWidth={2.25} />{l}</li>)}</ul>
    </div>
  );
}
function Wire() {
  return (
    <div className="flex items-center justify-center py-1 md:w-14 md:py-0" aria-hidden>
      <svg viewBox="0 0 56 12" className="hidden h-3 w-14 md:block"><path d="M0 6h50" className="dg-wire-live stroke-signal" strokeWidth="1.5" fill="none" /><path d="M46 1l8 5-8 5" className="stroke-signal" strokeWidth="1.5" fill="none" /></svg>
      <svg viewBox="0 0 12 28" className="h-7 w-3 md:hidden"><path d="M6 0v22" className="dg-wire-live stroke-signal" strokeWidth="1.5" fill="none" /><path d="M1 18l5 8 5-8" className="stroke-signal" strokeWidth="1.5" fill="none" /></svg>
    </div>
  );
}

/* ---------------- prototype vs production ---------------- */
export function ScopeSplit() {
  return (
    <div>
      <SectionHead eyebrow="Prototype and future scope" title="What runs today, and what comes next." sub="Everything marked planned is designed and labelled, never presented as working." />
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-signal/40 bg-brand-soft p-6 md:p-8">
          <p className="flex items-center gap-2 font-mono text-[13px] text-signal"><DataTag kind="sim" /> runs in this prototype</p>
          <ul className="mt-4 grid gap-3 text-[17px]">{SCOPE.runs.map((x) => <li key={x} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-good" strokeWidth={2.25} />{x}</li>)}</ul>
        </div>
        <div className="rounded-xl border border-dashed border-hairline-strong bg-surface p-6 md:p-8">
          <p className="flex items-center gap-2 font-mono text-[13px] text-muted-foreground"><DataTag kind="planned" /> shown, built next</p>
          <ul className="mt-4 grid gap-3 text-[17px] text-muted-ink">{SCOPE.planned.map((x) => <li key={x} className="flex gap-2"><span className="mt-2.5 size-1.5 shrink-0 rounded-full border border-hairline-strong" />{x}</li>)}</ul>
          <Link href="/vision" className="mt-6 inline-flex items-center gap-1.5 text-[15px] text-signal underline-offset-4 hover:underline">See the full vision <ArrowRight className="size-4" /></Link>
        </div>
      </div>
    </div>
  );
}

/* ---------------- faq ---------------- */
export function Faq() {
  return (
    <Accordion className="w-full">
      {FAQ.map((x) => (
        <AccordionItem key={x.q} value={x.q} className="border-hairline">
          <AccordionTrigger className="py-6 text-left text-[19px] font-medium hover:no-underline">{x.q}</AccordionTrigger>
          <AccordionContent className="pb-6 text-[17px] leading-7 text-muted-ink">{x.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

/* ---------------- final cta ---------------- */
export function FinalCta() {
  return (
    <div className="relative overflow-hidden rounded-xl bg-ink px-6 py-16 text-bg md:px-16 md:py-24">
      <DotGrid className="text-white/[0.14]" size={16} />
      <span className="absolute left-5 top-4 font-mono text-[12px] tracking-wide text-white/45">[ live demo ]</span>
      <div className="relative mx-auto max-w-[760px] text-center">
        <h2 className="font-display mx-auto max-w-[15ch] text-[44px] leading-[1.02] text-balance md:text-[80px]">Run a port day. Then break a crane.</h2>
        <p className="mx-auto mt-5 max-w-[46ch] text-[17px] leading-7 text-white/70">Press play on the live twin, then watch the Conductor re-plan and prove it.</p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link href="/twin?tour=1&s=1" className={btn.primaryMd}>Start the judge tour <ArrowRight className="size-4" /></Link>
          <Link href="/twin" className="inline-flex h-12 items-center gap-2 rounded-[3px] border border-white/25 px-6 text-[15px] text-white transition-colors hover:border-white/60">Open the live twin</Link>
        </div>
      </div>
    </div>
  );
}
