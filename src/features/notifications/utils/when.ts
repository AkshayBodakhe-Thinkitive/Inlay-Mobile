/* How a notification's time reads, and which day group it falls in. All in the phone's own time. */

export type DayGroup = 'today' | 'yesterday' | 'earlier';

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export function dayGroupOf(at: Date, now: Date): DayGroup {
  const days = Math.round((startOfDay(now).getTime() - startOfDay(at).getTime()) / 86_400_000);
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : 'earlier';
}

/** "Today, 23 Nov 2026", "Yesterday, 22 Nov 2026", then "Earlier". */
export function dayLabel(group: DayGroup, now: Date) {
  if (group === 'earlier') return 'Earlier';
  const d = startOfDay(now);
  if (group === 'yesterday') d.setDate(d.getDate() - 1);
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  return `${group === 'today' ? 'Today' : 'Yesterday'}, ${date}`;
}

/**
 * When it arrived: how long ago today ("Just now", "21 min ago", "10 hr ago"), the clock time
 * yesterday ("8:30 AM"), and the day before that ("Sep 29"; with the year in another year).
 */
export function whenOf(at: Date, now: Date) {
  const group = dayGroupOf(at, now);
  if (group === 'today') {
    const minutes = Math.max(0, Math.round((now.getTime() - at.getTime()) / 60_000));
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} min ago`;
    return `${Math.floor(minutes / 60)} hr ago`;
  }
  if (group === 'yesterday') return at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return at.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(at.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  });
}
