import { DataTag } from "@/components/kit";
import { num } from "@/lib/format";
import type { ProofKpi, ProofResult } from "@/engine/types";
import { cn } from "@/lib/utils";

const FMT: Record<string, number> = { co2Kg: 0, fuelL: 0 };
export function ProofHeadline({ proof }: { proof: ProofResult }) {
  const g = (k: string) => proof.kpis.find((x) => x.key === k);
  const t = g("turnaroundMin"), i = g("craneIdlePct"), w = g("anchorageWaitMin");
  if (!t || !i) return null;
  return (
    <p className="font-display max-w-[28ch] text-[34px] leading-[1.06] text-balance md:text-[52px]">
      Across {proof.seeds} simulated days, the Conductor cut ship turnaround by <span className="text-signal">{num(Math.abs(t.diff.mean), 1)} min</span>{w ? <>, anchorage wait by {num(Math.abs(w.diff.mean), 1)} min,</> : null} and crane idle by {num(Math.abs(i.diff.mean), 1)} points.
    </p>
  );
}

/** One row: manual mark, Conductor mark, the 95% range of the paired difference, and the difference. */
export function CiRow({ k }: { k: ProofKpi }) {
  const d = FMT[k.key] ?? 1;
  const lo = Math.min(k.baseline.mean, k.conductor.mean), hi = Math.max(k.baseline.mean, k.conductor.mean);
  const pad = (hi - lo || Math.abs(hi) * 0.1 || 1) * 1.2; const a = Math.min(lo, k.baseline.ci95[0], k.conductor.ci95[0]) - pad * 0.15, b = Math.max(hi, k.baseline.ci95[1], k.conductor.ci95[1]) + pad * 0.15;
  const x = (v: number) => `${((v - a) / (b - a || 1)) * 100}%`;
  const better = k.better === "lower" ? k.diff.mean < 0 : k.diff.mean > 0;
  const sure = k.diff.ci95[0] > 0 || k.diff.ci95[1] < 0;
  return (
    <div className="grid items-center gap-3 border-b border-hairline py-5 last:border-0 md:grid-cols-[200px_1fr_220px] md:gap-6">
      <div><p className="text-[15px] font-medium">{k.label}</p><p className="font-mono text-[11.5px] text-muted-foreground">{k.better} is better · {k.unit}</p></div>
      <div className="relative h-10" role="img" aria-label={`${k.label}: manual ${num(k.baseline.mean, d)}, Conductor ${num(k.conductor.mean, d)} ${k.unit}`}>
        <div className="absolute inset-x-0 top-1/2 h-px bg-hairline-strong" />
        <span className="absolute top-1/2 h-3 border-x border-ink/40" style={{ left: x(k.baseline.ci95[0]), width: `calc(${x(k.baseline.ci95[1])} - ${x(k.baseline.ci95[0])})`, transform: "translateY(-50%)" }} aria-hidden />
        <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-surface" style={{ left: x(k.baseline.mean) }} title="Manual" />
        <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand" style={{ left: x(k.conductor.mean) }} title="Conductor" />
        <span className="absolute -bottom-0.5 font-mono text-[10.5px] text-muted-foreground" style={{ left: x(k.baseline.mean), transform: "translateX(-50%)" }}>manual {num(k.baseline.mean, d)}</span>
        <span className="absolute -top-1 font-mono text-[10.5px] text-signal" style={{ left: x(k.conductor.mean), transform: "translateX(-50%)" }}>Conductor {num(k.conductor.mean, d)}</span>
      </div>
      <div className="md:text-right">
        <p className={cn("tabular font-mono text-[18px] font-medium", better ? "text-good" : "text-risk")}>{k.diff.mean > 0 ? "+" : "−"}{num(Math.abs(k.diff.mean), d)} {k.unit}</p>
        <p className="font-mono text-[11.5px] text-muted-foreground">95% range {num(k.diff.ci95[0], d)} to {num(k.diff.ci95[1], d)}{sure ? "" : " · includes zero"}</p>
      </div>
    </div>
  );
}
export const ProofLegend = () => <p className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[12px] text-muted-foreground"><span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full border-2 border-ink" />manual first-come-first-served</span><span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full bg-brand" />Conductor</span><DataTag kind="sim" /></p>;
