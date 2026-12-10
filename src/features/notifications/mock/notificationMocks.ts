import type { AppNotification } from '../types';

/* The prototype's Notifications (Inlay-Project/docs/screen-guide/screens/notifications.png).
   Today's two arrive a little before the app opens, so they always fall under "Today".
   Kept in memory: reading one stays read for the rest of the session, as the server would. */

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

export const mockNotifications: AppNotification[] = [
  {
    id: 'ntf_review',
    title: 'Dr. Patel is checking your record',
    body: 'Your doctor confirms your record, medicines above all.',
    createdAt: hoursAgo(0.5),
    read: false,
    link: { type: 'record', id: 'record' },
  },
  {
    id: 'ntf_ready',
    title: 'Your record is ready',
    body: 'We found records from 3 places and put them together.',
    createdAt: hoursAgo(0.6),
    read: false,
    link: { type: 'record', id: 'record' },
  },
  {
    id: 'ntf_colorectal',
    title: 'Colorectal cancer screening',
    body: 'Reminder 1 of 3. Screening is advised from age 45.',
    createdAt: '2026-09-29T09:00:00Z',
    read: false,
    link: { type: 'todo', id: 'gap:colorectal' },
  },
  {
    id: 'ntf_follow_up',
    title: 'Follow up after urgent care',
    body: 'Reminder 2 of 3. Book a visit with your doctor.',
    createdAt: '2026-09-15T09:00:00Z',
    read: false,
    link: { type: 'todo', id: 'visit:follow-up' },
  },
  {
    id: 'ntf_labs',
    title: 'New lab results',
    body: 'Your lipid and metabolic panel from Quest has arrived and is with Dr. Patel for review.',
    createdAt: '2026-08-14T09:00:00Z',
    read: false,
    link: { type: 'biomarker', id: 'ldl' },
  },
];

/** The bell's number, for Home's own mock. */
export const mockUnreadCount = () => mockNotifications.filter((n) => !n.read).length;
