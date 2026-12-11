import { onlineManager } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

import { ResponseError } from './generated/.kubb/client';

/*
 * Why something didn't load or save, in the patient's terms:
 * offline: the phone has no internet.
 * server: there is internet, but the server didn't answer or broke (no response, 5xx).
 * other: the server answered and refused; the screen's own message fits best.
 */
export type Problem = 'offline' | 'server' | 'other';

export const OFFLINE_SAVE = 'You’re offline. Try again when you’re connected.';
export const SERVER_DOWN = 'Can’t reach the server. Please try again in a moment.';

export function problemOf(error: unknown): Problem {
  if (!onlineManager.isOnline()) return 'offline';
  if (ResponseError.is(error)) return error.status >= 500 ? 'server' : 'other';
  if (isAxiosError(error)) return !error.response || error.response.status >= 500 ? 'server' : 'other';
  return 'other';
}

/** What to say when an action (a button) failed: offline, server down, or `fallback`. */
export function problemMessage(error: unknown, fallback: string) {
  const problem = problemOf(error);
  return problem === 'offline' ? OFFLINE_SAVE : problem === 'server' ? SERVER_DOWN : fallback;
}
