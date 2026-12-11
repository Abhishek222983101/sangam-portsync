/** Small formatting helpers shared by the kit and the pages. (Ported from Bunker; the polling hook is not needed: Sangam has no network data.) */
export const shortHash = (h: string, a = 6, b = 4) => (h.length > a + b + 3 ? `${h.slice(0, a)}…${h.slice(-b)}` : h);
export const ago = (iso?: string | number | null) => {
  if (!iso) return "";
  const t = typeof iso === "number" ? iso * 1000 : new Date(iso).getTime();
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (s < 90) return `${s} s ago`;
  if (s < 5400) return `${Math.round(s / 60)} min ago`;
  if (s < 172800) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
};
