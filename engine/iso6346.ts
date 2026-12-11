/** ISO 6346 container numbers: 4 letters (owner 3 + category U) + 6 digits + check digit. */
const LETTER_VALUES: Record<string, number> = {};
(() => {
  let v = 10;
  for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
    if (v % 11 === 0) v++;
    LETTER_VALUES[ch] = v++;
  }
})();

export function checkDigit(prefix10: string): number {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const ch = prefix10[i];
    const val = i < 4 ? LETTER_VALUES[ch] : Number(ch);
    sum += val * 2 ** i;
  }
  return (sum % 11) % 10;
}
export function makeId(owner3: string, serial: number): string {
  const body = owner3.toUpperCase() + "U" + String(serial % 1_000_000).padStart(6, "0");
  return body + checkDigit(body);
}
export function isValid(id: string): boolean {
  const s = id.replace(/[\s-]/g, "").toUpperCase();
  if (!/^[A-Z]{3}[UJZ][0-9]{7}$/.test(s)) return false;
  return checkDigit(s.slice(0, 10)) === Number(s[10]);
}
/** Accepts messy input ("csqu 305438-3") and returns the canonical form, or null. */
export function normalise(raw: string): string | null {
  const s = raw.replace(/[\s-]/g, "").toUpperCase();
  return /^[A-Z]{3}[UJZ][0-9]{7}$/.test(s) ? s : null;
}
