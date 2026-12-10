import { apiClient } from '@/shared/api/client';
import { USE_MOCK } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import { mockNotifications, mockUnreadCount } from '../mock/notificationMocks';
import type { NotificationFeed } from '../types';

/*
 * Each function checks USE_MOCK first. Paths and shapes follow the Milestone 1 contract
 * (docs/BE_docs/milestone-1-api-reference.md, NOT-01 to NOT-03).
 */

/** NOT-01: what Inlay has told the patient, newest first. */
export async function getNotifications(): Promise<NotificationFeed> {
  if (USE_MOCK) {
    await delay(300);
    const items = [...mockNotifications]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((n) => ({ ...n }));
    return { unreadCount: mockUnreadCount(), items, nextCursor: null };
  }
  const { data } = await apiClient.get<NotificationFeed>('/api/notifications', { params: { limit: 30 } });
  return data;
}

/** NOT-02: marks one notification read. */
export async function markNotificationRead(id: string): Promise<void> {
  if (USE_MOCK) {
    await delay(150);
    const n = mockNotifications.find((x) => x.id === id);
    if (n) n.read = true;
    return;
  }
  await apiClient.post(`/api/notifications/${encodeURIComponent(id)}/read`);
}

/** NOT-03: marks every notification read and clears the bell. */
export async function markAllNotificationsRead(): Promise<void> {
  if (USE_MOCK) {
    await delay(300);
    mockNotifications.forEach((n) => {
      n.read = true;
    });
    return;
  }
  await apiClient.post('/api/notifications/read-all');
}
