import type { RecordItem, TimelineEntry, TimelineKind, TimelineResult } from '../types';
import { valueOf, withUnit } from '../utils/format';
import { listName } from '../utils/medicines';
import { MOCK_BIOMARKERS, MOCK_MEDICINES, MOCK_RECORD_ITEMS } from './recordMocks';

/*
 * The sample timeline, made from the rest of the sample record so the two always agree. The real
 * backend sends the timeline ready-made (REC-08), newest first.
 */

const DOCTOR = 'Dr. Patel';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number) => String(n).padStart(2, '0');

/** "Jun 3, 2026" (how the medicine mocks write dates) to "2026-06-03". */
function isoOf(text: string) {
  const m = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(text);
  return m ? `${m[3]}-${pad(MONTHS.indexOf(m[1]) + 1)}-${pad(Number(m[2]))}` : text;
}

/** Imaging among Tests and orders: a report to read, or a scan like DEXA. */
const IMAGING = new Set(['ct-chest', 'dexa']);

/** Each day's results from one place, as one entry: labs, or vitals (blood pressure, weight). */
function resultDays(): TimelineEntry[] {
  const days = new Map<string, TimelineEntry & { results: TimelineResult[] }>();
  for (const b of MOCK_BIOMARKERS) {
    const kind: TimelineKind = b.group === 'pressure_weight' ? 'vitals' : 'labs';
    for (const p of b.results) {
      const key = `${kind}|${p.at}|${p.source}`;
      let day = days.get(key);
      if (!day) {
        // A lab order on the same day names the entry ("Lipid and metabolic panel").
        const order = MOCK_RECORD_ITEMS.find((i) => i.kind === 'tests' && !IMAGING.has(i.id) && i.date === p.at);
        day = {
          id: `${kind}-${p.at}-${days.size}`,
          kind,
          date: p.at,
          title: kind === 'vitals' ? 'Vitals' : order && order.source?.name === p.source ? order.title : 'Lab results',
          detail: p.source,
          results: [],
        };
        days.set(key, day);
      }
      day.results.push({ biomarkerId: b.id, name: b.name, value: withUnit(valueOf(p), b.unit), level: p.level });
    }
  }
  return [...days.values()];
}

const KIND_OF: Partial<Record<RecordItem['kind'], TimelineKind>> = {
  visits: 'visits',
  procedures: 'procedures',
  immunizations: 'immunizations',
};

/** Visits, procedures, immunizations and imaging: the record items that happened on a date. */
function itemEvents(): TimelineEntry[] {
  return MOCK_RECORD_ITEMS.flatMap((i): TimelineEntry[] => {
    const kind = IMAGING.has(i.id) ? 'imaging' : KIND_OF[i.kind];
    if (!kind || !i.date) return [];
    return [
      {
        id: `item-${i.id}`,
        kind,
        date: i.date,
        title: i.title,
        detail: i.source?.name,
        opens: i.reportId ? { target: 'report', id: i.reportId } : { target: 'item', id: i.id },
      },
    ];
  });
}

/** Each time a medicine was listed: by the doctor, the hospital, or the patient. */
function medicineEvents(): TimelineEntry[] {
  return MOCK_MEDICINES.flatMap((m) =>
    m.lists.map((l) => ({
      id: `medicine-${m.id}-${l.origin}`,
      kind: 'medicines' as const,
      date: isoOf(l.date),
      title: m.name,
      detail: `${l.dose}, ${listName(l.origin, DOCTOR)}`,
      opens: { target: 'medicine' as const, id: m.id },
    })),
  );
}

/** Everything that happened, newest first. An entry known only to the month or year sorts after that month's or year's days. */
export function buildMockTimeline(): TimelineEntry[] {
  return [...resultDays(), ...itemEvents(), ...medicineEvents()].sort((a, b) =>
    a.date === b.date ? 0 : a.date < b.date ? 1 : -1,
  );
}
