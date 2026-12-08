import { File, Paths } from 'expo-file-system';

/*
 * TEMPORARY: remembers how far the patient got (signed in and setting up, or set up) so a
 * relaunch skips sign-in until they log out. It stores no token or health data, only that
 * step. Replace it with the real auth store (tokens in expo-secure-store) once sign-in
 * returns tokens. The web build uses sessionStore.web.ts.
 */

/** A signed-in patient's step. Signed out is the absence of a saved session. */
export type SavedSession = 'onboarding' | 'ready';

const file = () => new File(Paths.document, 'session.json');

const isSaved = (v: unknown): v is SavedSession => v === 'onboarding' || v === 'ready';

/** The saved step, or null when signed out or the file can't be read. */
export function loadSession(): SavedSession | null {
  try {
    const f = file();
    if (!f.exists) return null;
    const saved: unknown = JSON.parse(f.textSync()).session;
    return isSaved(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function saveSession(session: SavedSession) {
  try {
    const f = file();
    if (!f.exists) f.create();
    f.writeSync(JSON.stringify({ session }));
  } catch {
    // Not saving only means the next launch starts at sign-in.
  }
}

export function clearSession() {
  try {
    const f = file();
    if (f.exists) f.delete();
  } catch {
    // Nothing to clear.
  }
}
