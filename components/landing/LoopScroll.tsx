"use client";

/* "How it works", driven by scrolling: a blue rail fills as you scroll the five steps of the loop and the
   diagram beside it moves to the matching state. Phones get one diagram per step, shown when it scrolls in.
   Everything in the diagram is an example, labelled as such. */
import { useCallback, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { Anchor, CloudSun, Container, Ship, TrainFront, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Eyebrow } from "./Frame";
import { Frame } from "./Diagram";

type Step = 0 | 1 | 2 | 3 | 4;
const STEPS = [
  { n: "1", title: "Sense", text: "Ship positions, crane states, truck GPS, rake schedules and the weather land in one live twin of the port. In the prototype these feeds are simulated." },
  { n: "2", title: "Simulate", text: "The twin runs the next hour forward: which ship berths when, which crane waits, which truck idles, whether the 14:00 rake leaves full." },
  { n: "3", title: "Decide", text: "The Conductor scores every berth, splits the cranes and matches trucks to drivers in one assignment, with hard rules first: draft, maintenance, hazmat, driver hours." },
  { n: "4", title: "Prove", text: "Before anyone acts, the plan runs on a ghost copy of the port against today's manual way. You see the ship minutes it saves, or costs." },
  { n: "5", title: "Act", text: "The operator approves or overrides with a reason. Sangam never writes to equipment; the crews get the plan, and the loop starts again." },
] as const;

const INPUTS = [
  { icon: Ship, label: "Ships", sub: "AIS position, ETA" },
  { icon: Anchor, label: "Cranes", sub: "state, health" },
  { icon: Truck, label: "Trucks", sub: "GPS, fuel, driver" },
  { icon: TrainFront, label: "Rail", sub: "rake slots" },
  { icon: CloudSun, label: "Weather", sub: "wind, rain" },
];
const OUTPUTS = ["Berth plan", "Crane split", "Truck jobs", "Rake fill"];

function Centre({ step }: { step: Step }) {
  if (step === 0) return (
    <div key="s0" className="pop-in grid gap-2">
      <p className="font-mono text-[11px] text-muted-foreground">twin · 06:00 · 5 feeds live</p>
      {["MSC ANNA · 4.2 nm out", "QC-07 · working · 31 moves/h", "T-114 · 68% fuel · driver 3.1 h", "R-03 · 14:00 · 52/90 TEU"].map((t, i) => (
        <p key={t} className="pop-in flex items-center gap-2 font-mono text-[12px]" style={{ animationDelay: `${i * 120}ms` }}><span className="size-1.5 rounded-full bg-good" />{t}</p>
      ))}
    </div>
  );
  if (step === 1) return (
    <div key="s1" className="pop-in">
      <p className="font-mono text-[11px] text-muted-foreground">next 60 min · simulated</p>
      <div className="mt-3 grid gap-2">
        {[["B1", 70, "ok"], ["B2", 45, "ok"], ["B3", 92, "warn"], ["Yard Y7", 84, "warn"], ["Rake R-03", 58, "risk"]].map(([k, v, t]) => (
          <div key={k as string} className="flex items-center gap-2 font-mono text-[12px]">
            <span className="w-16 shrink-0">{k}</span>
            <span className="h-2 flex-1 bg-hairline"><motion.span className={cn("block h-full", t === "ok" ? "bg-good" : t === "warn" ? "bg-warn" : "bg-risk")} initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} /></span>
            <span className="w-9 text-right">{v}%</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[13px] text-risk">Rake R-03 leaves 32 TEU short at 14:00.</p>
    </div>
  );
  if (step === 2) return (
    <div key="s2" className="pop-in">
      <p className="font-mono text-[11px] text-muted-foreground">Where should MSC ANNA berth?</p>
      <div className="mt-3 grid gap-2">
        {[["B3 · free now", 0.91, true, ""], ["B1 · free in 7 min", 0.74, false, ""], ["B2", 0, false, "rejected: draft 14.5 m > 13 m"]].map(([k, s, best, why], i) => (
          <div key={k as string} className={cn("pop-in rounded-md border px-3 py-2", best ? "border-brand/60 bg-brand-soft" : "border-hairline")} style={{ animationDelay: `${i * 140}ms` }}>
            <div className="flex items-center justify-between font-mono text-[12px]"><span>{k}</span><span className={best ? "text-signal" : "text-muted-foreground"}>{why ? "✕" : (s as number).toFixed(2)}</span></div>
            {why ? <p className="mt-1 font-mono text-[11px] text-risk">{why}</p> : <span className="mt-1.5 block h-1 bg-hairline"><motion.span className={cn("block h-full", best ? "bg-signal" : "bg-ink/40")} initial={{ width: 0 }} animate={{ width: `${(s as number) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.12 }} /></span>}
          </div>
        ))}
      </div>
    </div>
  );
  if (step === 3) return (
    <div key="s3" className="pop-in">
      <p className="font-mono text-[11px] text-muted-foreground">ghost port · same hour, two ways</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[["Keep the plan", 214, false], ["Re-plan", 176, true]].map(([k, v, win]) => (
          <div key={k as string} className={cn("rounded-md border p-3", win ? "border-brand/60 bg-brand-soft" : "border-hairline")}>
            <p className="text-[12px] text-muted-foreground">{k}</p>
            <p className={cn("mt-1 font-mono text-[22px]", win && "text-signal")}>{v}</p>
            <p className="font-mono text-[11px] text-muted-foreground">ship-min</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[13px]">Re-plan saves <span className="text-signal">38 ship-minutes</span> this hour.</p>
    </div>
  );
  return (
    <div key="s4" className="pop-in">
      <p className="font-mono text-[11px] text-muted-foreground">waiting for the operator</p>
      <div className="mt-3 rounded-md border border-hairline p-3">
        <p className="text-[14px]">Berth MSC ANNA at B3, lend QC-08 from B4.</p>
        <div className="mt-3 flex gap-2">
          <motion.span className="inline-flex h-8 items-center rounded-[3px] bg-brand px-3 text-[12.5px] text-white" initial={{ scale: 1 }} animate={{ scale: [1, 0.96, 1] }} transition={{ delay: 0.7, duration: 0.3 }}>Approve plan</motion.span>
          <span className="inline-flex h-8 items-center rounded-[3px] border border-hairline-strong px-3 text-[12.5px]">Override…</span>
        </div>
      </div>
      <motion.p className="mt-3 text-[13px] text-good" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0 }}>✓ Approved · sent to the crews</motion.p>
    </div>
  );
}

function LoopDiagram({ step }: { step: Step }) {
  const inOn = step === 0 || step === 1;
  const outOn = step === 4;
  return (
    <div className="grid items-center gap-3 md:grid-cols-[150px_28px_minmax(0,1fr)_28px_130px]">
      <ul className="grid gap-2">
        {INPUTS.map(({ icon: I, label, sub }) => (
          <li key={label} className={cn("flex items-center gap-2.5 rounded-md border bg-surface px-3 py-2 transition-colors duration-300", inOn ? "border-brand/50" : "border-hairline")}>
            <I className={cn("size-4 shrink-0", inOn ? "text-signal" : "text-muted-foreground")} aria-hidden />
            <span className="min-w-0"><span className="block text-[13px] leading-tight">{label}</span><span className="block truncate font-mono text-[10.5px] text-muted-foreground">{sub}</span></span>
          </li>
        ))}
      </ul>
      <svg viewBox="0 0 28 200" className="hidden h-[200px] w-7 md:block" aria-hidden><path d="M0 100h28" className={cn("stroke-signal", inOn && "dg-wire-live")} strokeWidth="1.5" fill="none" opacity={inOn ? 1 : 0.3} /></svg>
      <div className="min-h-[290px] rounded-lg border border-hairline-strong bg-surface p-4">
        <div className="mb-3 flex items-center justify-between border-b border-hairline pb-2.5">
          <span className="flex items-center gap-2 text-[14px] font-medium"><Container className="size-4 text-signal" aria-hidden />Sangam</span>
          <span className="font-mono text-[11px] text-signal">{STEPS[step].title.toLowerCase()}</span>
        </div>
        <Centre step={step} />
      </div>
      <svg viewBox="0 0 28 200" className="hidden h-[200px] w-7 md:block" aria-hidden><path d="M0 100h28" className={cn("stroke-signal", outOn && "dg-wire-live")} strokeWidth="1.5" fill="none" opacity={outOn ? 1 : 0.3} /></svg>
      <ul className="grid gap-2">
        {OUTPUTS.map((o, i) => (
          <li key={o} className={cn("rounded-md border px-3 py-2.5 text-[13px] transition-all duration-300", outOn ? "border-good/50 bg-surface" : "border-hairline bg-surface/60 text-muted-foreground")} style={{ transitionDelay: outOn ? `${i * 120}ms` : "0ms" }}>
            {outOn ? "✓ " : ""}{o}
          </li>
        ))}
      </ul>
    </div>
  );
}

function WhenSeen({ children, className }: { children: React.ReactNode; className?: string }) {
  const [seen, setSeen] = useState(false);
  const ref = useCallback((node: HTMLElement | null) => {
    if (!node) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: "0px 0px -20% 0px" });
    io.observe(node);
  }, []);
  return <div ref={ref} className={className}>{seen ? children : null}</div>;
}

export function LoopScroll() {
  const [active, setActive] = useState<Step>(0);
  const list = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 50%", "end 50%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.max(0, Math.min(4, Math.floor(v * 5))) as Step));

  return (
    <div>
      <Eyebrow>How it works</Eyebrow>
      <h2 className="font-display max-w-[18ch] text-[42px] leading-[0.98] text-balance md:text-[64px]">One loop, every few minutes.</h2>
      <p className="mt-5 max-w-[52ch] text-[16px] leading-7 text-muted-foreground md:text-[17px]">Sense, simulate, decide, prove, act. Keep scrolling; the diagram follows.</p>

      <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[minmax(280px,0.55fr)_minmax(0,1.45fr)] lg:gap-12">
        <div ref={list} className="relative pl-8 md:pl-10">
          <span className="absolute bottom-0 left-[5px] top-0 w-px bg-hairline-strong md:left-[7px]" aria-hidden />
          <motion.span className="absolute left-[5px] top-0 w-px origin-top bg-signal md:left-[7px]" style={{ scaleY: reduce ? scrollYProgress : fill, height: "100%" }} aria-hidden />
          {STEPS.map((s, i) => {
            const on = i === active;
            return (
              <div key={s.n} className="relative flex min-h-[36vh] flex-col justify-center py-6 lg:min-h-[48vh] lg:py-10">
                <span className={cn("absolute -left-[31px] top-1/2 size-[11px] -translate-y-1/2 border bg-background transition-colors duration-300 md:-left-[39px]", i <= active ? "border-signal" : "border-hairline-strong", on && "bg-signal")} aria-hidden />
                <h3 className={cn("flex items-baseline gap-3 text-[22px] tracking-[-0.01em] transition-colors duration-300 md:text-[26px]", on ? "text-foreground" : "text-muted-foreground")}>
                  <span className={cn("font-mono text-[15px]", on && "text-signal")}>{s.n}</span>
                  {s.title}
                </h3>
                <p className="mt-3 max-w-[44ch] text-[15px] leading-7 text-muted-foreground md:pl-7 md:text-[16px]">{s.text}</p>
                <div className="-ml-8 mt-6 lg:hidden">
                  <WhenSeen className="min-h-[520px]"><Frame label="[ example ]"><LoopDiagram step={i as Step} /></Frame></WhenSeen>
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden lg:block">
          <div className="sticky top-[max(6rem,calc(50vh-230px))]">
            <p className="sr-only" aria-live="polite">Step {STEPS[active].n} of 5: {STEPS[active].title}</p>
            <Frame label="[ example ]"><LoopDiagram step={active} /></Frame>
            <div className="mt-4 flex items-center gap-1.5" role="presentation">
              {STEPS.map((s, i) => (
                <span key={s.n} className="h-[3px] flex-1 bg-hairline-strong">
                  <span className={cn("block h-full bg-signal transition-[width] duration-500", i < active ? "w-full" : i === active ? "w-1/2" : "w-0")} />
                </span>
              ))}
            </div>
            <p className="mt-3 text-[13px] text-muted-foreground"><span className="font-mono text-signal">{STEPS[active].n}/5</span> · {STEPS[active].title}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
