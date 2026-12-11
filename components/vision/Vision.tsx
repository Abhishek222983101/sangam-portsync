import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DataTag, ProofChip } from "@/components/kit";
import { SOURCES } from "@/content/sources";
import { COMPARE, INTEGRATIONS, LAYERS, MODULES, ROADMAP, type Status } from "@/content/vision";
import { cn } from "@/lib/utils";

const TAG: Record<Status, { label: string; cls: string }> = {
  runs: { label: "runs today", cls: "border-signal/50 text-signal" },
  shown: { label: "shown, planned", cls: "border-dashed border-hairline-strong text-muted-foreground" },
  roadmap: { label: "roadmap", cls: "border-dotted border-hairline-strong text-muted-foreground" },
};
export function StatusTag({ s }: { s: Status }) { return <span className={cn("inline-flex whitespace-nowrap rounded-sm border px-1.5 font-mono text-[11px] leading-5", TAG[s].cls)}>{TAG[s].label}</span>; }

export function ArchDiagram() {
  return (
    <div className="rounded-xl border border-hairline-strong bg-surface p-3 md:p-5">
      <div className="flex items-center justify-between pb-3"><span className="font-mono text-[11px] text-muted-foreground">[ production architecture ]</span><span className="flex items-center gap-2 text-[12px] text-muted-foreground"><span className="size-2.5 rounded-sm bg-brand" />built in prototype<span className="ml-2 size-2.5 rounded-sm border border-dashed border-hairline-strong" />planned</span></div>
      <div className="grid gap-2">
        {LAYERS.map((l, i) => (
          <div key={l.name} className={cn("grid gap-3 rounded-lg border p-3 md:grid-cols-[170px_1fr] md:items-center md:p-4", l.tone === "built" ? "border-signal/40 bg-brand-soft" : "border-dashed border-hairline-strong")}>
            <p className="font-mono text-[13px]"><span className="text-muted-foreground">{i + 1}</span> · {l.name}</p>
            <ul className="flex flex-wrap gap-2">{l.items.map((x) => <li key={x} className="rounded-full border border-hairline bg-surface px-3 py-1 text-[13px]">{x}</li>)}</ul>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[13px] leading-6 text-muted-foreground">Production stack: a Rust twin core compiled to WebAssembly, Go adapters, Python with OR-Tools CP-SAT, Redpanda, PostgreSQL with Timescale and PostGIS, Redis. The prototype runs the Conductor and twin in the browser.</p>
    </div>
  );
}

export function ModuleGrid() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {MODULES.map((m) => (
        <div key={m.id} className="flex flex-col rounded-lg border border-hairline bg-surface p-5">
          <div className="flex items-center justify-between gap-2"><span className="font-mono text-[12px] text-muted-foreground">{m.id}</span><StatusTag s={m.status} /></div>
          <p className="mt-3 text-[18px] font-medium leading-snug">{m.name}</p>
          <p className="mt-1.5 text-[14px] leading-6 text-muted-foreground">{m.what}</p>
          <dl className="mt-4 grid gap-2 border-t border-hairline pt-4 text-[13.5px] leading-6">
            <div><dt className="font-mono text-[11px] text-muted-foreground">in this prototype</dt><dd>{m.prototype}</dd></div>
            <div><dt className="font-mono text-[11px] text-muted-foreground">built next</dt><dd className="text-muted-foreground">{m.next}</dd></div>
          </dl>
        </div>
      ))}
    </div>
  );
}

export function IntegrationMap() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
      <ul className="grid gap-2">{INTEGRATIONS.slice(0, 4).map((x) => <IntRow key={x.name} {...x} />)}</ul>
      <div className="mx-auto flex items-center gap-3 lg:flex-col">
        <svg viewBox="0 0 56 12" className="h-3 w-14 lg:hidden" aria-hidden><path d="M0 6h50" className="dg-wire-live stroke-signal" strokeWidth="1.5" fill="none" /></svg>
        <div className="rounded-xl bg-ink px-6 py-5 text-center text-bg"><p className="font-display text-[26px] leading-none">Sangam</p><p className="mt-1 font-mono text-[11px] text-white/60">integration hub</p></div>
      </div>
      <ul className="grid gap-2">{INTEGRATIONS.slice(4).map((x) => <IntRow key={x.name} {...x} />)}</ul>
    </div>
  );
}
function IntRow({ name, what, how }: { name: string; what: string; how: string }) {
  return (
    <li className="rounded-lg border border-dashed border-hairline-strong bg-surface p-4">
      <div className="flex items-center justify-between gap-2"><p className="text-[15px] font-medium">{name}</p><DataTag kind="planned" /></div>
      <p className="mt-1 text-[13.5px] leading-6 text-muted-foreground">{what}</p>
      <p className="mt-1 font-mono text-[11.5px] text-stamp">{how}</p>
    </li>
  );
}

export function DriverPhone() {
  return (
    <div className="mx-auto w-[290px] rounded-[34px] border border-ink/80 bg-ink p-2 shadow-[0_20px_50px_rgb(9_9_11/0.18)]">
      <div className="overflow-hidden rounded-[27px] bg-bg">
        <div className="flex items-center justify-between bg-surface px-5 pb-2 pt-4 text-[12px]"><span className="font-mono">D-031 · Ravi</span><span className="rounded-sm border border-hairline-strong px-1.5 font-mono text-[10px] text-muted-foreground">offline ok</span></div>
        <div className="space-y-3 p-4">
          <p className="font-mono text-[11px] text-muted-foreground">Next job</p>
          <p className="font-mono text-[20px] font-medium leading-tight">TCLU 482193 0</p>
          <div className="rounded-lg border border-hairline bg-surface p-3 text-[13.5px] leading-6">
            <p><b className="font-medium">Pick up</b> B3, crane QC-07</p>
            <p><b className="font-medium">Drop</b> Y7 reefer block, plug 14</p>
            <p className="text-muted-foreground">420 m · be at B3 in 3 min</p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[13px]"><div className="rounded-lg bg-brand-soft p-2.5"><p className="font-mono text-[10.5px] text-muted-foreground">fuel</p>62%</div><div className="rounded-lg bg-brand-soft p-2.5"><p className="font-mono text-[10.5px] text-muted-foreground">duty</p>3.1 h of 8</div></div>
          <div className="flex h-11 items-center justify-center rounded-[3px] bg-brand text-[14px] font-medium text-brand-ink">Start the job</div>
          <p className="text-center font-mono text-[10.5px] text-muted-foreground">planned · illustrative screen</p>
        </div>
      </div>
    </div>
  );
}

export function CompareTable() {
  return (
    <div className="overflow-x-auto rounded-lg border border-hairline bg-surface">
      <table className="w-full min-w-[820px] text-left text-[14px] leading-6">
        <thead className="border-b border-hairline bg-surface-2/60 font-mono text-[12px] text-muted-foreground"><tr><th className="p-4 font-normal">Existing system</th><th className="p-4 font-normal">What it does</th><th className="p-4 font-normal">Limit</th><th className="p-4 font-normal text-signal">Our approach</th></tr></thead>
        <tbody>
          {COMPARE.map((r) => (
            <tr key={r.system} className="border-b border-hairline align-top last:border-0">
              <td className="p-4 font-medium">{r.system}<div className="mt-1.5"><ProofChip href={SOURCES.find((s) => s.id === r.ref)?.href ?? "#"} label={`Source ${r.ref}`} /></div></td>
              <td className="p-4 text-muted-foreground">{r.does}</td><td className="p-4 text-muted-foreground">{r.limit}</td><td className="p-4">{r.ours}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Roadmap() {
  return (
    <ol className="grid gap-3 md:grid-cols-5 md:gap-0">
      {ROADMAP.map((r, i) => (
        <li key={r.stage} className={cn("relative rounded-lg border bg-surface p-4 md:mr-2", r.now ? "border-signal/50 bg-brand-soft" : "border-hairline")}>
          <p className="font-mono text-[11.5px] text-muted-foreground">{i + 1} · {r.when}{r.now && <span className="ml-2 text-signal">you are here</span>}</p>
          <p className="mt-2 text-[17px] font-medium">{r.stage}</p>
          <p className="mt-1.5 text-[13.5px] leading-6 text-muted-foreground">{r.what}</p>
        </li>
      ))}
    </ol>
  );
}

export function VisionCta() {
  return <Link href="/proof" className="inline-flex items-center gap-1.5 text-[15px] text-signal underline-offset-4 hover:underline">See the proof that the running parts work <ArrowRight className="size-4" /></Link>;
}
