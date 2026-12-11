"use client";
import { clock } from "@/lib/format";
import type { Decision } from "@/engine/types";
import { cn } from "@/lib/utils";
import { kindLabel, StatusPill } from "./DecisionAnatomy";

export function DecisionList({ items, selectedId, onSelect }: { items: Decision[]; selectedId?: string; onSelect: (id: string) => void }) {
  if (!items.length) return <p className="rounded-lg border border-dashed border-hairline-strong bg-surface-2/50 px-4 py-8 text-center text-[14px] text-muted-foreground">No decisions here yet. Run the day on the twin and they appear as the Conductor plans.</p>;
  return (
    <ul className="grid gap-2" aria-live="polite">
      {items.slice(0, 80).map((d) => (
        <li key={d.id}>
          <button onClick={() => onSelect(d.id)} aria-current={selectedId === d.id} className={cn("w-full rounded-lg border bg-surface p-3.5 text-left transition-colors hover:border-hairline-strong", selectedId === d.id ? "border-brand shadow-[inset_2px_0_0_var(--brand)]" : "border-hairline")}>
            <div className="flex items-center justify-between gap-2"><span className="font-mono text-[11.5px] text-muted-foreground">{d.id} · {kindLabel(d.kind)} · {clock(d.t)}</span><StatusPill s={d.status} /></div>
            <p className="mt-1.5 text-[14.5px] leading-snug">{d.title}</p>
            <p className="mt-1 font-mono text-[11.5px] text-muted-foreground">−{Math.abs(d.proof.minutesSaved).toFixed(1)} min est.</p>
          </button>
        </li>
      ))}
    </ul>
  );
}
