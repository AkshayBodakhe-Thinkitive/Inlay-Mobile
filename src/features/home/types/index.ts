/** One result on the trend line. `severity` runs 0 (at the edge of its range, yellow) to 1 (well beyond it, red). */
export type TrendPoint = { value: number; severity: number; level?: 'out' | 'borderline' | 'in' | 'none' };

export type Trend = {
  id: string;
  name: string;
  value: string;
  unit: string;
  /** Which way the latest result moved. */
  direction: 'up' | 'down';
  /** The status in words, e.g. "Above target". */
  statusWord: string;
  /** The last few results, latest last. */
  series: TrendPoint[];
};

export type RowIcon = 'calendar' | 'pill' | 'file' | 'flask';

export type HomeRow = {
  id: string;
  title: string;
  meta?: string;
  icon: RowIcon;
  /** A calendar block in place of the icon, for something that happens on a date. */
  date?: { top: string; day: string };
  /** A badge beside the title. */
  tag?: { label: string; tone: 'muted' | 'clay' };
  /** "Records differ" beside a medicine. */
  differs?: boolean;
  /** A record item the row opens (an outside visit). */
  opens?: { kind: 'visit'; id: string };
};

export type HomeData = {
  patient: { preferredName: string; unreadCount: number };
  biologicalAge: { calendar: number; biological: number; drivers: number };
  trends: Trend[];
  upcoming: HomeRow[];
  /** `note` is missing when the screen words it (it names the patient's doctor). */
  newInRecord: { rows: HomeRow[]; note?: string };
  medicines: { rows: HomeRow[]; supplements?: string };
  todo: HomeRow[];
  /** Share of this week's AI credit used, 0 to 1. */
  aiCreditUsed: number;
};
