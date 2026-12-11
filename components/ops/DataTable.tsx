import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { DataTag } from "@/components/kit";

export type Col<T> = { key: string; head: string; cell: (r: T) => ReactNode; align?: "right"; planned?: boolean; mono?: boolean };

/** Records table (pattern from 21st.dev "records-table", on Bunker hairlines). A real <table>; first column sticky; planned columns are dashed and say so. */
export function DataTable<T>({ cols, rows, rowKey, empty = "Nothing to show yet.", max = 60 }: { cols: Col<T>[]; rows: T[]; rowKey: (r: T) => string; empty?: string; max?: number }) {
  if (!rows.length) return <p className="rounded-lg border border-dashed border-hairline-strong bg-surface-2/50 px-4 py-8 text-center text-[14px] text-muted-foreground">{empty}</p>;
  return (
    <div className="max-h-[560px] overflow-auto rounded-lg border border-hairline bg-surface">
      <table className="w-full min-w-[640px] text-left text-[13.5px]">
        <thead className="sticky top-0 z-10 bg-surface-2 font-mono text-[11.5px] text-muted-foreground">
          <tr>{cols.map((c, i) => <th key={c.key} scope="col" className={cn("whitespace-nowrap border-b border-hairline px-3.5 py-2.5 font-normal", c.align === "right" && "text-right", i === 0 && "sticky left-0 bg-surface-2", c.planned && "border-l border-dashed border-hairline-strong")}>{c.head}{c.planned && <span className="ml-1.5 align-middle"><DataTag kind="planned" /></span>}</th>)}</tr>
        </thead>
        <tbody>
          {rows.slice(0, max).map((r) => (
            <tr key={rowKey(r)} className="border-b border-hairline last:border-0 hover:bg-surface-2/50">
              {cols.map((c, i) => <td key={c.key} className={cn("px-3.5 py-2.5", c.align === "right" && "text-right tabular", c.mono && "font-mono text-[12.5px]", i === 0 && "sticky left-0 bg-surface font-medium", c.planned && "border-l border-dashed border-hairline-strong text-muted-foreground")}>{c.cell(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > max && <p className="border-t border-hairline px-3.5 py-2 font-mono text-[11.5px] text-muted-foreground">Showing {max} of {rows.length}</p>}
    </div>
  );
}

export function Bar({ value, tone }: { value: number; tone?: "good" | "warn" | "risk" }) {
  const t = tone ?? (value >= 0.9 ? "risk" : value >= 0.8 ? "warn" : "good");
  return <span className="inline-flex w-24 items-center gap-2 align-middle"><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"><span className={cn("block h-full rounded-full", t === "good" ? "bg-good" : t === "warn" ? "bg-warn" : "bg-risk")} style={{ width: `${Math.min(100, Math.round(value * 100))}%` }} /></span><span className="font-mono text-[11.5px] tabular text-muted-foreground">{Math.round(value * 100)}%</span></span>;
}
