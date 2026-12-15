import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_ROOTS } from '@/shared/api/queryKeys';
import { useLoadState } from '@/shared/hooks/useLoadState';

import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService';
import type { AppNotification, NotificationFeed } from '../types';
import { dayGroupOf, type DayGroup } from '../utils/when';

const KEY = QUERY_ROOTS.notifications;
const GROUPS: DayGroup[] = ['today', 'yesterday', 'earlier'];

/** The feed, grouped by day (Today, Yesterday, Earlier), with its unread count. */
export function useNotifications(now = new Date()) {
  const query = useQuery({ queryKey: KEY, queryFn: getNotifications });
  const load = useLoadState(query);
  const data = query.data;
  const items = data?.items ?? [];
  const groups = GROUPS.map((group) => ({
    group,
    items: items.filter((n) => dayGroupOf(new Date(n.createdAt), now) === group),
  })).filter((g) => g.items.length > 0);
  return {
    ...load,
    groups,
    empty: !!data && items.length === 0,
    unreadCount: data?.unreadCount ?? 0,
  };
}

/**
 * The bell's number on Home: the inbox's unread count. It shares the feed's query, so reading a
 * notification updates the bell at once.
 */
export function useUnreadNotifications() {
  const { data } = useQuery({ queryKey: KEY, queryFn: getNotifications });
  return data?.unreadCount ?? 0;
}

/**
 * Marking read: the card turns read at once (the feed is updated in place), then the feed and
 * Home's bell are fetched again. A failure puts the server's state back.
 */
export function useMarkRead() {
  const client = useQueryClient();

  // A fetch in flight would overwrite the change, so it's cancelled first.
  const markLocally = async (read: (n: AppNotification) => boolean) => {
    await client.cancelQueries({ queryKey: KEY });
    client.setQueryData<NotificationFeed>(KEY, (feed) => {
      if (!feed) return feed;
      const items = feed.items.map((n) => (read(n) ? { ...n, read: true } : n));
      return { ...feed, items, unreadCount: items.filter((n) => !n.read).length };
    });
  };
  const refresh = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: KEY }),
      client.invalidateQueries({ queryKey: QUERY_ROOTS.home }),
    ]);

  const one = useMutation({
    mutationFn: markNotificationRead,
    onMutate: (id) => markLocally((n) => n.id === id),
    onSettled: refresh,
  });
  const all = useMutation({
    mutationFn: markAllNotificationsRead,
    onMutate: () => markLocally(() => true),
    onSettled: refresh,
  });

  return { markRead: (id: string) => one.mutate(id), markAllRead: () => all.mutate() };
}
