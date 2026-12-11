const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Parses an ISO date (YYYY-MM-DD) without time-zone drift. */
function parts(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return { y, m, d };
}

/** "Aug 2026". */
export function monthYear(iso: string) {
  const { y, m } = parts(iso);
  return `${MONTHS[m - 1]} ${y}`;
}

/** "Aug 14, 2026". */
export function fullDate(iso: string) {
  const { y, m, d } = parts(iso);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** "Aug 12" in this year, "Aug 12, 2025" in another. */
export function shortDate(text: string, now = new Date()) {
  const m = /^([A-Z][a-z]{2} \d{1,2}), (\d{4})$/.exec(text);
  return m && Number(m[2]) === now.getFullYear() ? m[1] : text;
}

export const timeOf = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00`).getTime();

/**
 * A timeline date within its year: "Aug 14" for a day, "Oct" for a month, nothing for a year
 * (the year heading says it). Takes YYYY-MM-DD, YYYY-MM or YYYY.
 */
export function dayInYear(date: string) {
  const [, m, d] = date.split('-').map(Number);
  if (!m) return '';
  return d ? `${MONTHS[m - 1]} ${d}` : MONTHS[m - 1];
}

/** The same date in full, for screen readers: "Aug 14, 2026", "Oct 2025", "1999". */
export function spokenDate(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  if (!m) return String(y);
  return d ? `${MONTHS[m - 1]} ${d}, ${y}` : `${MONTHS[m - 1]} ${y}`;
}
