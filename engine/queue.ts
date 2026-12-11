/** Binary min-heap keyed (t, seq). Plain data, structuredClone safe. */
export interface QItem<E> { t: number; seq: number; ev: E }
export interface EventQueue<E> { heap: QItem<E>[]; seq: number }

export const createQueue = <E>(): EventQueue<E> => ({ heap: [], seq: 0 });
const less = <E>(a: QItem<E>, b: QItem<E>) => a.t < b.t || (a.t === b.t && a.seq < b.seq);

export function push<E>(q: EventQueue<E>, t: number, ev: E): void {
  const h = q.heap;
  const item = { t, seq: q.seq++, ev };
  let i = h.length;
  h.push(item);
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (!less(item, h[p])) break;
    h[i] = h[p];
    i = p;
  }
  h[i] = item;
}
export const peek = <E>(q: EventQueue<E>): QItem<E> | undefined => q.heap[0];
export const size = <E>(q: EventQueue<E>) => q.heap.length;

export function pop<E>(q: EventQueue<E>): QItem<E> | undefined {
  const h = q.heap;
  if (h.length === 0) return undefined;
  const top = h[0];
  const last = h.pop()!;
  if (h.length > 0) {
    let i = 0;
    const n = h.length;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= n) break;
      if (c + 1 < n && less(h[c + 1], h[c])) c++;
      if (!less(h[c], last)) break;
      h[i] = h[c];
      i = c;
    }
    h[i] = last;
  }
  return top;
}
