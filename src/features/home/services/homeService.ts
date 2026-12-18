import { mockUnreadCount } from '@/features/notifications/mock/notificationMocks';
import { toMedicine, type ApiMedication } from '@/features/record/services/recordApi';
import { patientGet } from '@/shared/api/patientApi';
import { USE_MOCK_RECORD } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import { MOCK_HOME } from '../mock/homeMocks';
import type { HomeData, HomeRow } from '../types';

/*
 * Home's Milestone 1 cards (Upcoming, New in your record, Your medicines) come from the backend's
 * GET /api/v1/patient/home/ unless USE_MOCK_RECORD is on. The other cards (biological age, trends,
 * To do, the AI credit) belong to later milestones and stay on sample data. The greeting, photo
 * and bell count come from their own APIs (ONB-02, ONB-01, NOT-01).
 */

type ApiUpcoming = {
  id: string;
  title: string;
  type: string;
  start_at: string | null;
  utc_offset: string;
  provider_name: string;
  location_name: string;
};

type ApiHome = {
  upcoming: ApiUpcoming | null;
  outside_visits: { id: string; title: string; date: string; source_name: string }[] | null;
  medicines: { items: ApiMedication[]; active_count: number; action_needed_count: number };
  supplements: string[];
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * The appointment's time on the clinic's clock: start_at is UTC, utc_offset ("-08:00") is the
 * clinic's. Without an offset it's shown on the phone's clock. Read with the getUTC… methods.
 */
function clinicClock(startAt: string, offset: string) {
  const at = new Date(startAt);
  const m = /^([+-])(\d{2}):(\d{2})$/.exec(offset);
  if (!m) return new Date(at.getTime() - at.getTimezoneOffset() * 60_000);
  const minutes = (Number(m[2]) * 60 + Number(m[3])) * (m[1] === '-' ? -1 : 1);
  return new Date(at.getTime() + minutes * 60_000);
}

/** "9:30 AM". */
const timeText = (d: Date) => {
  const h = d.getUTCHours();
  return `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

/** The calendar block: the weekday within the next 6 days, otherwise the month, over the day. */
function dateBlock(d: Date, now = new Date()) {
  const days = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) -
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000;
  return { top: days >= 0 && days <= 6 ? DAYS[d.getUTCDay()] : MONTHS[d.getUTCMonth()], day: String(d.getUTCDate()) };
}

function upcomingRow(u: ApiUpcoming): HomeRow {
  const clock = u.start_at ? clinicClock(u.start_at, u.utc_offset) : undefined;
  return {
    id: u.id,
    title: u.title,
    meta: [clock && timeText(clock), u.provider_name, u.location_name].filter(Boolean).join(', ') || u.type || undefined,
    icon: 'calendar',
    date: clock ? dateBlock(clock) : undefined,
  };
}

/** "Jun 3" for a calendar day (YYYY-MM-DD), shown as is. */
const dayText = (iso: string) => {
  const [, m, d] = iso.split('-').map(Number);
  return m && d ? `${MONTHS[m - 1]} ${d}` : iso;
};

function toHome(api: ApiHome): Pick<HomeData, 'upcoming' | 'newInRecord' | 'medicines'> {
  return {
    upcoming: api.upcoming ? [upcomingRow(api.upcoming)] : [],
    // null: the practice's own health system isn't set up, so outside visits can't be told. Hidden either way.
    newInRecord: {
      rows: (api.outside_visits ?? []).map((v) => ({
        id: v.id,
        title: v.title,
        meta: [v.source_name, dayText(v.date)].filter(Boolean).join(', '),
        icon: 'calendar',
        tag: { label: 'Outside your clinic', tone: 'muted' },
        opens: { kind: 'visit', id: v.id },
      })),
    },
    medicines: {
      rows: api.medicines.items.map((item) => {
        const m = toMedicine(item);
        return {
          id: m.id,
          title: m.name,
          // "20 mg once daily, Dr. Sample".
          meta: [m.lists[0]?.dose, item.prescriber_name].filter(Boolean).join(', '),
          icon: 'pill' as const,
          differs: item.records_differ === true && item.needs_answer,
        };
      }),
      supplements: api.supplements.length ? `Supplements: ${api.supplements.join(', ')}` : undefined,
    },
  };
}

/** Everything Home shows. */
export async function getHome(): Promise<HomeData> {
  const sample = { ...MOCK_HOME, patient: { ...MOCK_HOME.patient, unreadCount: mockUnreadCount() } };
  if (USE_MOCK_RECORD) {
    await delay(300);
    // The bell follows the notifications mock, so reading them clears it, as the server would.
    return sample;
  }
  const api = await patientGet<ApiHome>('home/');
  return { ...sample, ...toHome(api) };
}
