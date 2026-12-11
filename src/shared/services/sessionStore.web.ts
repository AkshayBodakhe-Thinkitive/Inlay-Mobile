/*
 * TEMPORARY, web build: the same as sessionStore.ts, kept in localStorage since
 * expo-file-system has no web support. Replace with the real auth store.
 */

export type SavedSession = 'returning' | 'onboarding' | 'ready';

const KEY = 'inlay.session';

const isSaved = (v: unknown): v is SavedSession =>
  v === 'returning' || v === 'onboarding' || v === 'ready';

export function loadSession(): SavedSession | null {
  try {
    const saved = globalThis.localStorage?.getItem(KEY);
    return isSaved(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function saveSession(session: SavedSession) {
  try {
    globalThis.localStorage?.setItem(KEY, session);
  } catch {
    // Private mode or storage full: the next visit starts at sign-in.
  }
}

export function clearSession() {
  try {
    globalThis.localStorage?.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
