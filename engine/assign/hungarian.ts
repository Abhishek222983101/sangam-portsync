/**
 * Rectangular assignment (Hungarian / Kuhn-Munkres, O(n^2 m)). cost[i][j]; Infinity = infeasible.
 * Returns rowToCol (-1 where unassigned: no feasible column left) and the total finite cost.
 */
export interface Assignment { rowToCol: number[]; cost: number }
const BIG = 1e9;

export function hungarian(cost: number[][]): Assignment {
  const R = cost.length;
  const C = R ? cost[0].length : 0;
  if (R === 0 || C === 0) return { rowToCol: new Array(R).fill(-1), cost: 0 };
  const transpose = R > C;
  const n = transpose ? C : R;
  const m = transpose ? R : C;
  const a = (i: number, j: number) => {
    const v = transpose ? cost[j - 1][i - 1] : cost[i - 1][j - 1];
    return Number.isFinite(v) ? v : BIG;
  };
  const u = new Array(n + 1).fill(0);
  const v = new Array(m + 1).fill(0);
  const p = new Array(m + 1).fill(0);
  const way = new Array(m + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Array(m + 1).fill(Infinity);
    const used = new Array(m + 1).fill(false);
    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity;
      let j1 = 0;
      for (let j = 1; j <= m; j++) {
        if (used[j]) continue;
        const cur = a(i0, j) - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= m; j++) {
        if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const rowToCol = new Array(R).fill(-1);
  let total = 0;
  for (let j = 1; j <= m; j++) {
    if (p[j] === 0) continue;
    const i = p[j] - 1;
    const r = transpose ? j - 1 : i;
    const c = transpose ? i : j - 1;
    if (Number.isFinite(cost[r][c])) { rowToCol[r] = c; total += cost[r][c]; }
  }
  return { rowToCol, cost: total };
}
