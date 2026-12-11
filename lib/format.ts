const nf = new Intl.NumberFormat("en-IN");
export const num = (n: number, d = 0) => (d ? n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d }) : nf.format(Math.round(n)));
export const pct = (n: number, d = 0) => `${num(n, d)}%`;
/** Sim seconds → "HH:MM" clock (scenario starts 06:00). */
export const clock = (tSec: number, startH = 6) => {
  const m = Math.floor(tSec / 60) + startH * 60;
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
export const mins = (n: number) => `${num(n, n < 10 ? 1 : 0)} min`;
export const signed = (n: number, d = 1) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${num(Math.abs(n), d)}`;
