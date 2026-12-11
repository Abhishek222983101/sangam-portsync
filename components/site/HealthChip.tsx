"use client";
import Link from "next/link";
import { healthBand, useSim } from "@/lib/store";
import { cn } from "@/lib/utils";

const GLYPH = { good: <circle cx="6" cy="6" r="4.5" />, warn: <path d="M6 1l5.5 10h-11z" />, risk: <rect x="1.5" y="1.5" width="9" height="9" /> };

/** Header chip: live port health from the running simulation. A different shape per band, so status never relies on colour alone. */
export function HealthChip({ className }: { className?: string }) {
  const frame = useSim((s) => s.frame);
  if (!frame) return <Link href="/twin" className={cn("inline-flex h-8 items-center gap-1.5 rounded-sm border border-hairline-strong px-2.5 font-mono text-[12px] text-muted-foreground", className)}>Health: paused</Link>;
  const h = Math.round(frame.kpi.health);
  const b = healthBand(h);
  const color = `var(--${b.tone})`;
  return (
    <Link href="/twin" role="status" aria-live="polite" title={`Port health ${h}, ${b.label}. Simulated. Open the live twin.`}
      className={cn("inline-flex h-8 items-center gap-1.5 rounded-sm border px-2.5 font-mono text-[12px] transition-colors hover:bg-surface-2", className)}
      style={{ borderColor: `color-mix(in oklab, ${color} 45%, transparent)`, color }}>
      <svg viewBox="0 0 12 12" className="size-3" aria-hidden fill={color}>{GLYPH[b.tone]}</svg>
      <span className="font-semibold tabular">{h}</span><span>{b.label}</span>
      <span className="rounded-[3px] border border-hairline-strong px-1 text-[10px] text-muted-foreground">sim</span>
    </Link>
  );
}
