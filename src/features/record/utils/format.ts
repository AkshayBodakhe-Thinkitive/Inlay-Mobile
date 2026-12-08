import type { Biomarker, ResultPoint } from '../types';
import { monthYear } from './dates';

/** The result as it's shown: "134/86" or the plain number. */
export const valueOf = (p: ResultPoint) => p.shown ?? String(p.value);

export const latestOf = (b: Biomarker) => b.results[b.results.length - 1];

/** Results measured the usual way: the ones joined by the line. */
export const joinedOf = (b: Biomarker) => b.results.filter((p) => p.method !== 'home_kit');

/** "162 mg/dL" (a % sticks to its number). */
export const withUnit = (value: string, unit: string) => (unit ? `${value}${unit === '%' ? '' : ' '}${unit}` : value);

export const trendWords = (b: Biomarker) =>
  b.direction === 'up' ? 'Trending up' : b.direction === 'down' ? 'Trending down' : 'Steady';

/** "Up from 128 in Apr 2022, across 4 results." One result or none has no takeaway. */
export function takeawayOf(b: Biomarker): string | undefined {
  const joined = joinedOf(b);
  if (joined.length < 2) return undefined;
  const first = joined[0];
  const across = `across ${joined.length} results`;
  if (b.direction === 'steady') return `Steady since ${monthYear(first.at)}, ${across}.`;
  return `${b.direction === 'up' ? 'Up' : 'Down'} from ${valueOf(first)} in ${monthYear(first.at)}, ${across}.`;
}
