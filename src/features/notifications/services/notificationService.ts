import { patientNotificationsReadAllCreate } from '@/shared/api/generated/clients/patientNotificationsReadAllCreate';
import { patientNotificationsReadCreate } from '@/shared/api/generated/clients/patientNotificationsReadCreate';
import { patientNotificationsRetrieve } from '@/shared/api/generated/clients/patientNotificationsRetrieve';
import type { Notification } from '@/shared/api/generated/types/Notification';
import { USE_MOCK_AUTH } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import { mockNotifications, mockUnreadCount } from '../mock/notificationMocks';
import type { AppNotification, NotificationFeed, NotificationLink } from '../types';

/*
 * The patient's notifications (patient-notifications in the API schema). They follow
 * USE_MOCK_AUTH, like the other patient-account calls: they need the real sign-in's token, and
 * the bell on Home should count the real inbox whenever sign-in is real.
 */

/** NOT-01: what Inlay has told the patient, newest first (the first page), and the unread count. */
export async function getNotifications(): Promise<NotificationFeed> {
  if (USE_MOCK_AUTH) {
    await delay(300);
    const items = [...mockNotifications]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((n) => ({ ...n }));
    return { unreadCount: mockUnreadCount(), items, nextCursor: null };
  }
  const page = await patientNotificationsRetrieve();
  return {
    unreadCount: page.unread_count,
    items: page.results.map(toNotification),
    nextCursor: page.next,
  };
}

/** NOT-02: marks one notification read. */
export async function markNotificationRead(id: string): Promise<void> {
  if (USE_MOCK_AUTH) {
    await delay(150);
    const n = mockNotifications.find((x) => x.id === id);
    if (n) n.read = true;
    return;
  }
  await patientNotificationsReadCreate({ path: { notification_id: id } });
}

/** NOT-03: marks every notification read and clears the bell. */
export async function markAllNotificationsRead(): Promise<void> {
  if (USE_MOCK_AUTH) {
    await delay(300);
    mockNotifications.forEach((n) => {
      n.read = true;
    });
    return;
  }
  await patientNotificationsReadAllCreate();
}

function toNotification(n: Notification): AppNotification {
  return {
    id: n.id,
    title: n.title,
    body: n.body,
    createdAt: n.created_at,
    read: n.read_at != null,
    link: linkOf(n),
  };
}

/** The item each backend `target_type` opens, when the app has a page for it. */
const TARGETS: Record<string, NotificationLink['type']> = {
  biomarker: 'biomarker',
  lab_result: 'biomarker',
  medication: 'medication',
  appointment: 'appointment',
  record_item: 'record_item',
};

/**
 * Where tapping goes. The backend's target types aren't listed in the schema yet, so a known one
 * opens its item, and otherwise the category decides: record news opens the Record tab, tasks
 * and reminders open To do, anything else just marks the card read.
 */
function linkOf(n: Notification): NotificationLink | null {
  const type = TARGETS[n.target_type];
  if (type && n.target_id) return { type, id: n.target_id };
  switch (n.category) {
    case 'patient_record':
    case 'tests':
    case 'reports':
    case 'hospital_events':
      return { type: 'record', id: 'record' };
    case 'tasks_and_messages':
    case 'reminders':
      return { type: 'todo', id: 'todo' };
    default:
      return null;
  }
}
