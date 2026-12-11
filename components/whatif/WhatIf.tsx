"use client";
import { CloudRain, Flame, Ship, TrainFront, Users, Wrench, Loader2 } from "lucide-react";
import { DataTag } from "@/components/kit";
import { num, signed } from "@/lib/format";
import type { KpiSummary, WhatIf, WhatIfKind, WhatIfResult } from "@/engine/types";
import { cn } from "@/lib/utils";

export const INJECTIONS: { kind: WhatIfKind; title: string; what: string; icon: typeof Wrench; def: WhatIf }[] = [
  { kind: "crane_fault", title: "Crane fault", what: "A quay crane stops for 45 minutes mid-ship.", icon: Wrench, def: { kind: "crane_fault", durationMin: 45 } },
  { kind: "ship_delay", title: "Ship delay", what: "The next arrival is 40 minutes late, so a window goes unused.", icon: Ship, def: { kind: "ship_delay", durationMin: 40 } },
  { kind: "weather_stop", title: "Wind stop", what: "Crane work stops for 20 minutes. Little to re-plan, so expect a small gain.", icon: CloudRain, def: { kind: "weather_stop", durationMin: 20 } },
  { kind: "rake_delay", title: "Late train", what: "A rake arrives 60 minutes late and boxes pile in the yard.", icon: TrainFront, def: { kind: "rake_delay", durationMin: 60 } },
  { kind: "driver_shortage", title: "Driver shortage", what: "Eight drivers do not report. Trucks wait for people.", icon: Users, def: { kind: "driver_shortage", count: 8 } },
  { kind: "surge", title: "Arrival surge", what: "Three extra ships arrive within the hour.", icon: Flame, def: { kind: "surge", count: 3 } },
];

export function InjectionCards({ onRun, busy, active }: { onRun: (w: WhatIf) => void; busy?: boolean; active?: WhatIfKind }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {INJECTIONS.map((i) => (
        <li key={i.kind}>
          <button onClick={() => onRun(i.def)} disabled={busy} className={cn("group flex h-full w-full flex-col rounded-lg border bg-surface p-5 text-left transition-[border-color,transform] hover:-translate-y-0.5 hover:border-hairline-strong disabled:opacity-60", active === i.kind ? "border-brand" : "border-hairline")}>
            <span className="flex size-10 items-center justify-center rounded-[5px] border border-hairline bg-background">{busy && active === i.kind ? <Loader2 className="size-[18px] animate-spin" aria-hidden /> : <i.icon className="size-[18px]" strokeWidth={1.6} aria-hidden />}</span>
            <p className="mt-4 text-[17px] font-medium">{i.title}</p>
            <p className="mt-1 flex-1 text-[14px] leading-6 text-muted-foreground">{i.what}</p>
            <span className="mt-4 text-[13.5px] text-signal">Run on a copy of the port →</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const ROWS: { key: keyof KpiSummary; label: string; unit: string; lower: boolean; d?: number }[] = [
  { key: "turnaroundMin", label: "Ship turnaround", unit: "min", lower: true },
  { key: "anchorageWaitMin", label: "Anchorage wait", unit: "min", lower: true },
  { key: "craneIdlePct", label: "Crane idle", unit: "%", lower: true },
  { key: "rakeOnTimePct", label: "Rakes on time", unit: "%", lower: false },
  { key: "yardFillPct", label: "Yard fill", unit: "%", lower: true },
  { key: "co2Kg", label: "CO₂", unit: "kg", lower: true, d: 0 },
];
export function CompareView({ r, onApply, applied }: { r: WhatIfResult; onApply?: () => void; applied?: boolean }) {
  return (
    <div className="rounded-lg border border-hairline bg-surface">
      <p className="border-b border-hairline px-4 py-3 text-[15px]">Re-planning saves <b className="font-mono font-medium tabular">{num(Math.abs(r.decision.proof.minutesSaved), 0)} ship-minutes</b> in port over the next {r.horizonMin} min <span className="text-muted-foreground">(total time in port, summed over ships).</span></p>
      <div className="grid grid-cols-[1.2fr_1fr_1fr_0.8fr] gap-x-3 border-b border-hairline bg-surface-2/60 px-4 py-2.5 font-mono text-[11.5px] text-muted-foreground"><span>Next {r.horizonMin} min</span><span>Keep the plan</span><span className="text-signal">Re-plan</span><span className="text-right">Change</span></div>
      {ROWS.map((x) => {
        const a = r.keep[x.key] as number, b = r.replan[x.key] as number, d = b - a, good = x.lower ? d < 0 : d > 0;
        return (
          <div key={x.key} className="grid grid-cols-[1.2fr_1fr_1fr_0.8fr] items-center gap-x-3 border-b border-hairline px-4 py-3 text-[14.5px] last:border-0">
            <span>{x.label}</span><span className="font-mono tabular text-muted-foreground">{num(a, x.d ?? 1)} {x.unit}</span><span className="font-mono tabular">{num(b, x.d ?? 1)} {x.unit}</span>
            <span className={cn("text-right font-mono tabular text-[13px]", Math.abs(d) < 0.05 ? "text-muted-foreground" : good ? "text-good" : "text-risk")}>{signed(d, x.d ?? 1)}</span>
          </div>
        );
      })}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline p-4">
        <p className="flex items-center gap-2 font-mono text-[12px] text-muted-foreground"><DataTag kind="est" /> both branches ran on a copy of the port with the same random numbers</p>
        {onApply && <button onClick={onApply} disabled={applied} className="inline-flex h-11 items-center rounded-[3px] bg-brand px-5 text-[14px] font-medium text-brand-ink hover:bg-brand-hover disabled:opacity-60">{applied ? "Applied to the live twin" : "Apply the re-plan"}</button>}
      </div>
    </div>
  );
}
