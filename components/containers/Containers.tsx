"use client";
import { useState } from "react";
import { Search, Thermometer, TriangleAlert } from "lucide-react";
import { DataTag } from "@/components/kit";
import { isValid as isoValid } from "@/engine/iso6346";
import { clock } from "@/lib/format";
import { queryParam } from "@/lib/params";
import type { Container, ContainerState } from "@/engine/types";
import { cn } from "@/lib/utils";

const STAGES: { id: ContainerState; label: string }[] = [
  { id: "on_ship", label: "On ship" }, { id: "discharged", label: "Discharged" }, { id: "in_yard", label: "In yard" }, { id: "on_rake", label: "On rake" }, { id: "gated_out", label: "Gated out" },
];

/** Forgiving input: trims, uppercases, removes spaces and dashes, and says what it understood. */
export function parseRef(raw: string) {
  const q = queryParam.parse(raw); const s = q.toUpperCase().replace(/[\s\-_.]/g, "");
  if (!s) return { s, kind: "empty" as const };
  if (/^[A-Z]{4}\d{7}$/.test(s)) return { s, kind: "container" as const, valid: isoValid(s) };
  if (/^MAA\w+/.test(s) || /^BL/.test(s)) return { s, kind: "bl" as const };
  if (/^BKG\w+/.test(s)) return { s, kind: "booking" as const };
  return { s, kind: "other" as const };
}
export const fmtBox = (id: string) => (id.length === 11 ? `${id.slice(0, 4)} ${id.slice(4, 10)} ${id.slice(10)}` : id);

export function SearchBox({ onSearch, busy, sample }: { onSearch: (ref: string) => void; busy?: boolean; sample?: string }) {
  const [v, setV] = useState("");
  const p = parseRef(v);
  const note = p.kind === "empty" ? "Paste a container number, bill of lading or booking. Spaces and dashes are fine." : p.kind === "container" ? (p.valid ? `Container number ${fmtBox(p.s)}. Check digit is correct.` : `Looks like a container number, but the check digit does not match ISO 6346. Searching anyway.`) : p.kind === "bl" ? `Bill of lading ${p.s}.` : p.kind === "booking" ? `Booking ${p.s}.` : `Searching "${p.s}" as a number, bill of lading or booking.`;
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (p.s) onSearch(p.s); }} className="max-w-[640px]">
      <label htmlFor="cref" className="sr-only">Container number, bill of lading or booking</label>
      <div className="flex flex-col gap-2 rounded-lg border border-hairline-strong bg-surface p-2 sm:flex-row">
        <input id="cref" value={v} onChange={(e) => setV(e.target.value.slice(0, 64))} autoComplete="off" spellCheck={false} placeholder="TCLU 482193 0 · MAA2612345 · BKG…" className="h-12 min-w-0 flex-1 rounded-md bg-transparent px-3 font-mono text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]" />
        <button type="submit" disabled={!p.s || busy} className="inline-flex h-12 items-center justify-center gap-2 rounded-[3px] bg-brand px-5 text-[14px] font-medium text-brand-ink hover:bg-brand-hover disabled:opacity-50"><Search className="size-4" aria-hidden />Track</button>
      </div>
      <p className={cn("mt-2 text-[13px]", p.kind === "container" && !p.valid ? "text-warn" : "text-muted-foreground")} aria-live="polite">{note}</p>
      {sample && <p className="mt-1 text-[13px] text-muted-foreground">Try <button type="button" className="font-mono text-signal underline underline-offset-4" onClick={() => { setV(sample); onSearch(sample); }}>{fmtBox(sample)}</button></p>}
    </form>
  );
}

export function Lifecycle({ counts }: { counts: Partial<Record<ContainerState, number>> }) {
  return (
    <ol className="grid gap-2 sm:grid-cols-5">
      {STAGES.map((s, i) => (
        <li key={s.id} className="relative rounded-lg border border-hairline bg-surface p-4">
          <p className="font-mono text-[11.5px] text-muted-foreground">{i + 1} · {s.label}</p>
          <p className="tabular mt-1.5 text-[30px] font-medium leading-none">{counts[s.id] ?? 0}</p>
        </li>
      ))}
    </ol>
  );
}

export function ContainerCard({ c }: { c: Container }) {
  const stage = STAGES.findIndex((s) => s.id === c.state);
  const tempBad = c.reefer && c.tempC != null && c.setpointC != null && Math.abs(c.tempC - c.setpointC) > 2;
  return (
    <article className="rounded-lg border border-hairline bg-surface">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline p-4 md:p-5">
        <div><p className="font-mono text-[11.5px] text-muted-foreground">[ container ]</p><h3 className="font-mono text-[24px] font-medium">{fmtBox(c.id)}</h3></div>
        <div className="flex gap-2">{c.reefer && <span className="inline-flex items-center gap-1 rounded-sm border border-signal/50 px-2 font-mono text-[11.5px] leading-6 text-signal"><Thermometer className="size-3.5" aria-hidden />reefer</span>}{c.imdg && <span className="inline-flex items-center gap-1 rounded-sm border border-warn px-2 font-mono text-[11.5px] leading-6 text-warn"><TriangleAlert className="size-3.5" aria-hidden />IMDG {c.imdg}</span>}</div>
      </header>
      <div className="p-4 md:p-5">
        <ol className="flex flex-wrap items-center gap-1.5 font-mono text-[12px]" aria-label="Lifecycle">
          {STAGES.map((s, i) => <li key={s.id} className={cn("rounded-sm border px-2 py-1", i < stage ? "border-hairline text-muted-foreground" : i === stage ? "border-signal bg-brand-soft text-signal" : "border-dashed border-hairline text-muted-foreground/60")}>{s.label}</li>)}
        </ol>
        <dl className="mt-5 grid gap-x-8 gap-y-2.5 text-[14.5px] sm:grid-cols-2">
          {[["Size", `${c.sizeFt} ft`], ["Bill of lading", c.bl], ["Booking", c.booking], ["Ship", c.shipId], ["Yard block", c.blockId ?? "not in yard"], ["Destination", `${c.destination} by ${c.mode}`], ...(c.reefer ? [["Temperature", `${c.tempC?.toFixed(1)} °C (set ${c.setpointC} °C)`]] : [])].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-3 border-b border-hairline pb-1.5"><dt className="text-muted-foreground">{k}</dt><dd className={cn("font-mono tabular", k === "Temperature" && tempBad && "text-risk")}>{v}</dd></div>
          ))}
        </dl>
        <h4 className="mt-6 font-mono text-[11.5px] text-muted-foreground">History <DataTag kind="sim" /></h4>
        <ol className="mt-2 grid gap-1.5 border-l border-hairline pl-4">{c.history.map((h, i) => <li key={i} className="relative text-[14px]"><span className="absolute -left-[21px] top-2 size-1.5 rounded-full bg-ink/40" aria-hidden /><span className="font-mono text-[12px] text-muted-foreground">{clock(h.t)}</span> {h.event}</li>)}</ol>
      </div>
    </article>
  );
}
