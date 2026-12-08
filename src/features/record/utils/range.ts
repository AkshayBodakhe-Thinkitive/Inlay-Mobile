/**
 * The range bar's scale: the range readable and the value always on it. "Below X" shows from 75%
 * of X, "X or above" up to 160% of X.
 */
export function rangeDomain(low: number | undefined, high: number | undefined, value: number): [number, number] {
  const a = low ?? (high !== undefined ? high * 0.75 : value * 0.75);
  const z = high ?? (low !== undefined ? low * 1.6 : value * 1.25);
  const span = Math.max(z - a, Math.abs(value) * 0.1, 1e-6);
  let min = Math.min(a - span * 0.35, value - span * 0.08);
  const max = Math.max(z + span * 0.35, value + span * 0.08);
  if (min < 0 && Math.min(a, value) >= 0) min = 0;
  return [min, max];
}

/** The over-time chart's vertical scale: the results and the nearest range edge, with room above and below. */
export function valueDomain(values: number[], low?: number, high?: number, pad = 0.18): [number, number] {
  let min = Math.min(...values);
  let max = Math.max(...values);
  const latest = values[values.length - 1];
  const edges = [low, high].filter((e): e is number => e !== undefined);
  if (low !== undefined && high !== undefined && min >= low && max <= high) {
    min = low;
    max = high;
  } else if (edges.length) {
    const near = edges.reduce((a, e) => (Math.abs(e - latest) < Math.abs(a - latest) ? e : a));
    const reach = 1.5 * Math.max(max - min, Math.abs(near - latest));
    min = Math.min(min, near);
    max = Math.max(max, near);
    for (const e of edges) {
      if (e === near) continue;
      if ((e > max ? e - max : min - e) <= reach) {
        min = Math.min(min, e);
        max = Math.max(max, e);
      }
    }
  }
  const span = max - min || Math.max(Math.abs(max) * 0.1, 1);
  return [min - span * pad, max + span * pad];
}

/** Positions on a time scale between x0 and x1; one point sits in the middle. A minimum gap keeps crowded dots apart. */
export function timeScale(times: number[], x0: number, x1: number, minGap = 0): number[] {
  const n = times.length;
  if (!n) return [];
  if (n === 1) return [(x0 + x1) / 2];
  const t0 = times[0];
  const span = Math.max(times[n - 1] - t0, 1);
  const xs = times.map((t) => x0 + ((t - t0) / span) * (x1 - x0));
  for (let i = 1; i < n; i++) if (xs[i] - xs[i - 1] < minGap) xs[i] = xs[i - 1] + minGap;
  const over = xs[n - 1] - x1;
  if (over > 0) for (let i = n - 2; i >= 0; i--) xs[i] = Math.min(xs[i], xs[i + 1] - minGap);
  return xs;
}
