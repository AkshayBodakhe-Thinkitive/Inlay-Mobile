import type { PatientBiomarker } from '@/shared/api/generated/types/PatientBiomarker';
import type { PatientBiomarkerDetail } from '@/shared/api/generated/types/PatientBiomarkerDetail';
import type { ResultPoint as ApiResultPoint } from '@/shared/api/generated/types/ResultPoint';

import type {
  Biomarker,
  ItemDetailKind,
  ItemResult,
  Level,
  Medicine,
  MedicineList,
  MedicineOrigin,
  RecordItem,
  RecordKind,
  ResultPoint,
  SavedAnswer,
  TimelineEntry,
  TimelineKind,
} from '../types';
import { fullDate } from '../utils/dates';

/*
 * The backend's record and medicines shapes (patient-record and patient-medicines, merged to dev
 * on 2026-12-17; see docs/BE_docs/milestone-1-api-reference.md), and how each becomes what the
 * screens read. Written by hand: the schema shows the paged lists as plain arrays. Missing text
 * is "", decimals are strings, a `date` is a calendar day to show as is.
 */

/* ------------------------------------------------------------- biomarkers -- */

/*
 * GET biomarkers/ and biomarkers/{id}/ (REC-02, REC-03). Each biomarker has `target`, "your
 * range" (physician, then optimal, then lab), and its results: `recent` (newest 6) on the list,
 * `points` (newest 200) on the detail, both newest first. A result's `status` is "" when it
 * couldn't be graded, and `value` is null when it couldn't be put in the biomarker's unit.
 */

const num = (v: string | null | undefined) => (v === null || v === undefined || v === '' ? undefined : Number(v));

const GRADES: Record<string, Level> = { in_range: 'in', borderline: 'borderline', out_of_range: 'out' };

/** "Below 100", "Above 40", "40 to 100". */
function rangeText(low?: number, high?: number) {
  if (low !== undefined && high !== undefined) return `${low} to ${high}`;
  if (high !== undefined) return `Below ${high}`;
  if (low !== undefined) return `Above ${low}`;
  return '';
}

/** 0 at the range's edge, 1 at a quarter of the range's edge beyond it: shades the line from yellow to red. */
function severityOf(value: number, low?: number, high?: number) {
  const over = high !== undefined && value > high ? (value - high) / Math.abs(high || 1) : 0;
  const under = low !== undefined && value < low ? (low - value) / Math.abs(low || 1) : 0;
  return Math.min(Math.max(over, under) / 0.25, 1);
}

function toPoint(p: ApiResultPoint, low?: number, high?: number): ResultPoint | undefined {
  const value = num(p.value);
  if (value === undefined || !p.collected_at) return undefined;
  const level = GRADES[p.status] ?? 'none';
  return { at: p.collected_at, value, level, severity: level === 'out' ? severityOf(value, low, high) : 0, source: p.source_name };
}

/**
 * One biomarker as the screens read it, from its results newest first. Undefined when it has no
 * result with a number (nothing to draw).
 */
export function toBiomarker(b: PatientBiomarker | PatientBiomarkerDetail): Biomarker | undefined {
  const low = num(b.target?.low);
  const high = num(b.target?.high);
  const all = 'points' in b && b.points.length ? b.points : b.recent;
  const results = all
    .map((p) => toPoint(p, low, high))
    .filter((p): p is ResultPoint => !!p)
    .reverse();
  const latest = results[results.length - 1];
  if (!latest) return undefined;

  const side = high !== undefined && latest.value > high ? 'above' : low !== undefined && latest.value < low ? 'below' : undefined;
  const status = latest.level;
  const statusWord =
    status === 'out'
      ? side === 'below' ? 'Below target' : 'Above target'
      : status === 'borderline' ? 'Borderline' : status === 'in' ? 'In range' : 'Not graded';
  return {
    id: b.id,
    name: b.name,
    group: b.category,
    unit: b.unit,
    target: { low, high, text: rangeText(low, high) },
    status,
    side,
    direction: b.movement === 'rising' ? 'up' : b.movement === 'falling' ? 'down' : 'steady',
    statusWord,
    results,
    needsReview: b.latest?.needs_review || undefined,
  };
}

const RANK: Record<Level, number> = { out: 0, borderline: 1, in: 2, none: 3 };

/** Out of range first, then borderline, in range and not graded; the backend's watch order within each. */
export function byConcern(a: Biomarker, b: Biomarker) {
  return RANK[a.status] - RANK[b.status];
}

/* ----------------------------------------------------------------- record -- */

export type ApiCategory = { key: string; label: string; count: number };

export type ApiItemRow = {
  id: string;
  kind: ItemDetailKind;
  title: string;
  meta: string;
  date: string | null;
  source_name: string;
  outside_clinic: boolean | null;
};

type ApiItemResult = {
  name: string;
  value: string | null;
  value_text: string;
  unit: string;
  normal_range: string;
  flag_name: string;
  status: 'in_range' | 'borderline' | 'out_of_range' | '';
  biomarker_id: string | null;
};

export type ApiItem = {
  id: string;
  kind: ItemDetailKind;
  title: string;
  date: string | null;
  outside_clinic: boolean | null;
  text: string;
  facts: { key: string; label: string; value: string; value_type: 'date' | 'text' | string }[];
  results: ApiItemResult[];
  source: { name: string; last_updated: string | null } | null;
};

export type ApiTimelineEntry = {
  id: string;
  kind: 'labs' | 'vitals' | 'medicines' | 'imaging' | 'visits';
  date: string;
  title: string;
  detail: string;
  source_name: string;
  outside_clinic: boolean | null;
  readings: { name: string; value: string; unit: string; status: ApiItemResult['status']; biomarker_id: string | null }[];
  opens: { kind: ItemDetailKind | 'medicine'; id: string } | null;
};

/** The Record sections the app has a list for, by the backend's key. */
const SECTIONS: Record<string, RecordKind | 'biomarkers' | 'medicines'> = {
  biomarkers: 'biomarkers',
  tests: 'tests',
  medicines: 'medicines',
  conditions: 'conditions',
  visits: 'visits',
  allergies: 'allergies',
};

export function toCategories(categories: ApiCategory[]) {
  return categories
    .filter((c) => SECTIONS[c.key])
    .map((c) => ({ key: SECTIONS[c.key], label: c.label }));
}

/** The section (and icon) an item belongs to, from its own kind. */
const SECTION_OF: Record<ItemDetailKind, RecordKind> = {
  lab_report: 'tests',
  imaging_report: 'tests',
  condition: 'conditions',
  visit: 'visits',
  allergy: 'allergies',
};

const LEVELS: Record<string, Level | undefined> = { in_range: 'in', borderline: 'borderline', out_of_range: 'out' };

/** "Outside your clinic" only when the backend says so (null: it can't tell yet, so no badge). */
const outside = (value: boolean | null) => (value === true ? 'Outside your clinic' : undefined);

const dayText = (iso: string | null | undefined) => (iso ? fullDate(iso) : undefined);

export function toItemRow(row: ApiItemRow): RecordItem {
  return {
    id: row.id,
    kind: SECTION_OF[row.kind] ?? 'tests',
    detailKind: row.kind,
    title: row.title,
    meta: [row.meta, dayText(row.date)].filter(Boolean).join(', ') || undefined,
    providedBy: outside(row.outside_clinic),
    facts: [],
    date: row.date ?? undefined,
  };
}

function toResult(r: ApiItemResult): ItemResult {
  const shown = r.value !== null && r.value !== '' ? [r.value, r.unit].filter(Boolean).join(' ') : r.value_text;
  return {
    name: r.name,
    value: shown || '–',
    level: LEVELS[r.status],
    flag: r.flag_name || undefined,
    range: r.normal_range || undefined,
    biomarkerId: r.biomarker_id ?? undefined,
  };
}

export function toItem(item: ApiItem): RecordItem {
  return {
    id: item.id,
    kind: SECTION_OF[item.kind] ?? 'tests',
    detailKind: item.kind,
    title: item.title,
    providedBy: outside(item.outside_clinic),
    facts: item.facts.map((f) => ({
      label: f.label,
      value: f.value_type === 'date' && /^\d{4}-\d{2}-\d{2}/.test(f.value) ? fullDate(f.value) : f.value,
    })),
    source: item.source
      ? { name: item.source.name, lastUpdated: dayText(item.source.last_updated) ?? '–' }
      : undefined,
    results: item.results.map(toResult),
    text: item.text || undefined,
    date: item.date ?? undefined,
  };
}

export function toTimelineEntry(e: ApiTimelineEntry): TimelineEntry {
  const opens: TimelineEntry['opens'] = !e.opens
    ? undefined
    : e.opens.kind === 'medicine'
      ? { target: 'medicine', id: e.opens.id }
      : { target: 'item', id: e.opens.id, kind: e.opens.kind };
  return {
    id: e.id,
    kind: e.kind as TimelineKind,
    date: e.date,
    title: e.title,
    detail: [e.detail, e.detail === e.source_name ? '' : e.source_name].filter(Boolean).join(', ') || undefined,
    results: e.readings.length
      ? e.readings.map((r) => ({
          name: r.name,
          value: [r.value, r.unit].filter(Boolean).join(' '),
          level: LEVELS[r.status],
          biomarkerId: r.biomarker_id ?? undefined,
        }))
      : undefined,
    opens,
  };
}

/* -------------------------------------------------------------- medicines -- */

type ApiAnswer = {
  answer: 'as_listed' | 'differently' | 'stopped' | 'never_started';
  detail: string;
  stopped_reason: '' | 'doctor_told_me' | 'ran_out' | 'side_effect' | 'other';
  note: string;
  answered_at: string;
  is_current: boolean;
};

type ApiVersion = {
  id: string;
  origin: 'your_clinic' | 'other_provider' | 'you' | 'unknown';
  source_name: string;
  name: string;
  is_current: boolean;
  dose: string | null;
  dose_unit: string;
  dose_text: string;
  frequency: string;
  instructions: string;
  prescriber_name: string;
  date: string | null;
  end_date: string | null;
  stop_reason: string;
};

export type ApiMedication = {
  id: string;
  kind: 'medicine' | 'supplement';
  name: string;
  is_current: boolean;
  dose: string | null;
  dose_unit: string;
  dose_text: string;
  frequency: string;
  prescriber_name: string;
  records_differ: boolean | null;
  difference: string | null;
  needs_answer: boolean;
  answer: ApiAnswer | null;
  versions: ApiVersion[];
};

const ORIGINS: Record<ApiVersion['origin'], MedicineOrigin> = {
  your_clinic: 'doctor',
  other_provider: 'hospital',
  you: 'you',
  unknown: 'hospital',
};

/** "20 mg once daily", or a supplement's free text. */
export function doseLine(v: { dose: string | null; dose_unit: string; dose_text: string; frequency: string }) {
  const amount = v.dose ? [v.dose, v.dose_unit].filter(Boolean).join(' ') : v.dose_text;
  // "Once daily" reads as "once daily" after the amount; an abbreviation ("BID") stays as it is.
  const often = /^[A-Z][a-z]/.test(v.frequency) && amount ? v.frequency[0].toLowerCase() + v.frequency.slice(1) : v.frequency;
  return [amount, often].filter(Boolean).join(' ') || 'Dose not listed';
}

function toAnswer(a: ApiAnswer): SavedAnswer {
  const answeredAt = a.answered_at;
  switch (a.answer) {
    case 'differently':
      return { answer: 'differently', detail: a.detail, answeredAt };
    case 'stopped':
      return {
        answer: 'stopped',
        stoppedReason: a.stopped_reason || undefined,
        note: a.note || undefined,
        answeredAt,
      };
    default:
      return { answer: a.answer, answeredAt };
  }
}

function toList(v: ApiVersion): MedicineList {
  return {
    origin: ORIGINS[v.origin] ?? 'hospital',
    dose: doseLine(v),
    date: dayText(v.date) ?? '',
    source: v.source_name || undefined,
  };
}

export function toMedicine(m: ApiMedication): Medicine {
  const main = m.versions[0];
  return {
    id: m.id,
    name: m.name,
    kind: m.kind,
    lists: m.versions.length
      ? m.versions.map(toList)
      : [{ origin: 'hospital', dose: doseLine(m), date: '' }],
    ended: m.is_current
      ? undefined
      : main?.stop_reason || (main?.end_date ? `Ended ${fullDate(main.end_date)}` : 'Ended'),
    // An answer the lists have moved on from is asked again.
    answer: m.answer?.is_current ? toAnswer(m.answer) : undefined,
    recordsDiffer: m.records_differ,
    needsAnswer: m.needs_answer,
  };
}
