/* The shapes of NOT-01 (docs/BE_docs/milestone-1-api-reference.md, "Notifications"). */

/** Where tapping a notification goes. */
export type NotificationLink = {
  type: 'biomarker' | 'medication' | 'appointment' | 'record_item' | 'record' | 'todo';
  id: string;
};

export type AppNotification = {
  id: string;
  title: string;
  /** Never more health detail than the app already shows a signed-in patient. */
  body: string;
  createdAt: string;
  read: boolean;
  /** Null when it goes nowhere. */
  link: NotificationLink | null;
};

export type NotificationFeed = {
  /** The bell's number on Home. */
  unreadCount: number;
  items: AppNotification[];
  nextCursor: string | null;
};
