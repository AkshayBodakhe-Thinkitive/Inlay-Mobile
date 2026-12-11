/** How a result stands against its range, as the clinic decides it. */
export type Level = 'out' | 'borderline' | 'in';

export type BodySystemKey = 'blood_sugar' | 'cholesterol' | 'pressure_weight' | 'vitamins';

export type ResultPoint = {
  /** ISO date of the result. */
  at: string;
  value: number;
  /** Display text when it isn't the plain number (e.g. "134/86"). */
  shown?: string;
  source: string;
  /** Results measured another way (a home kit) are drawn hollow and never joined to the line. */
  method?: 'lab' | 'home_kit';
  /** This result's standing. */
  level: Level;
  /** Yellow (0, at the edge of the range) to red (1, well beyond it). Used to colour the line. */
  severity: number;
};

export type Zone = { name: string; range: string; below?: number };

export type Biomarker = {
  id: string;
  name: string;
  group: BodySystemKey;
  unit: string;
  target: { low?: number; high?: number; text: string };
  /** The latest result's standing. */
  status: Level;
  side?: 'above' | 'below';
  direction: 'up' | 'down' | 'steady';
  /** "Above target", "Below target" or "Borderline". */
  statusWord: string;
  /** Every result, oldest first. */
  results: ResultPoint[];
  /** Clinical ranges (HbA1c): one bar in a segment for each. */
  zones?: Zone[];
  /** The doctor will review the latest result. */
  needsReview?: boolean;
  methodNote?: string;
  /** The smallest change that counts as moving, so a change smaller than this stays a ripple on a chart. */
  minChange?: number;
};

export type BodySystem = { key: BodySystemKey; label: string };

export type RecordKind = 'conditions' | 'visits' | 'allergies' | 'immunizations' | 'procedures' | 'tests';

export type RecordItem = {
  id: string;
  kind: RecordKind;
  title: string;
  meta?: string;
  /** A caution under the title, e.g. "Records differ". */
  caution?: string;
  /** Who gave it: shown as a badge on the details page. */
  providedBy?: string;
  facts: { label: string; value: string }[];
  source?: { name: string; lastUpdated: string };
  /** Opens an imaging report in place of the details page. */
  reportId?: string;
  /**
   * When it happened, ISO: a day (2026-08-12), or 2025-10 / 1999 when the record only holds that.
   * Places it on the timeline; items with no date (conditions, allergies) aren't on it.
   */
  date?: string;
};

/* ------------------------------------------------------------------ timeline -- */

/** The kinds of event on the timeline, each with its own filter chip. */
export type TimelineKind =
  | 'labs'
  | 'vitals'
  | 'medicines'
  | 'imaging'
  | 'visits'
  | 'procedures'
  | 'immunizations';

/** One result taken on a timeline day; opens its biomarker. */
export type TimelineResult = { biomarkerId: string; name: string; value: string; level: Level };

/** Something that happened in the patient's record, on a date (INLAY-452). */
export type TimelineEntry = {
  id: string;
  kind: TimelineKind;
  /** ISO: a day, or YYYY-MM / YYYY when the record only holds that. */
  date: string;
  title: string;
  /** Where it came from: "Quest Diagnostics", "20 mg once a day, Dr. Patel’s list". */
  detail?: string;
  /** Labs and vitals: every result taken that day, each opening its biomarker. */
  results?: TimelineResult[];
  /** What a tap on the entry opens. Labs and vitals open their results instead. */
  opens?: { target: 'item' | 'report' | 'medicine'; id: string };
};

export type Report = {
  id: string;
  title: string;
  from: string;
  date: string;
  orderedBy: string;
  summary: string;
  /** Number of pages; the images are bundled sample scans for now. */
  pages: number;
};

export type MedicineOrigin = 'doctor' | 'hospital' | 'you';

export type MedicineList = { origin: MedicineOrigin; dose: string; date: string };

export type Medicine = {
  id: string;
  name: string;
  kind: 'medicine' | 'supplement';
  lists: MedicineList[];
  /** How a past medicine ended. */
  ended?: string;
  /** What the patient said they take, once they have answered. */
  answer?: SavedAnswer;
};

export type MedicineAnswer =
  | { answer: 'as_listed' }
  | { answer: 'differently'; detail: string }
  | { answer: 'stopped'; stoppedReason?: 'doctor_told_me' | 'ran_out' | 'side_effect' | 'other'; note?: string }
  | { answer: 'never_started' };

export type SavedAnswer = MedicineAnswer & { answeredAt: string };
