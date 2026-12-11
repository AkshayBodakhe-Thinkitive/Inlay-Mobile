import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from '@/shared/services/tokenStore';

import { ResponseError } from './generated/.kubb/client';
import { authTokenRefreshCreate } from './generated/clients/authTokenRefreshCreate';

/*
 * Keeps the signed-in patient's access token fresh (AUTH-06), after inlay-frontend's src/auth.tsx.
 *
 * The access token is short-lived (15 minutes); the refresh token lasts longer (a day, more with
 * remember me). /api/v1/auth/token/refresh/ trades the refresh token for a new access token.
 *
 * - Before a call: a token that expires within 30 seconds is refreshed first (getFreshAccessToken).
 * - After a call: a 401 the expiry check didn't predict (a revoked token, the phone's clock off)
 *   refreshes once and replays the request (client.ts).
 * - Calls made together share one refresh request.
 * - The server refusing the refresh token (expired, revoked, password changed) ends the session:
 *   the tokens are forgotten and onSessionExpired's listeners run (RootNavigator shows Session
 *   expired). No connection only fails this attempt; the session stays for the next one.
 */

/** Refresh this long before the access token's expiry, so it can't lapse on the way. */
const LEEWAY_SECONDS = 30;

/** A JWT's `exp` (seconds since 1970), or null when it can't be read. */
function expiryOf(token: string): number | null {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = part.padEnd(part.length + ((4 - (part.length % 4)) % 4), '=');
    const exp: unknown = JSON.parse(atob(padded)).exp;
    return typeof exp === 'number' ? exp : null;
  } catch {
    return null;
  }
}

/** True when the token has expired, or will within `leeway` seconds. Unreadable counts as not expired. */
function isExpired(token: string, leeway = 0) {
  const exp = expiryOf(token);
  return exp !== null && exp - leeway <= Date.now() / 1000;
}

const listeners = new Set<() => void>();

/** Runs `listener` when the session ends because it can no longer be refreshed. Returns the unsubscribe. */
export function onSessionExpired(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function endSession() {
  await clearTokens();
  listeners.forEach((listener) => listener());
}

let refreshing: Promise<string | null> | null = null;

/** A new access token, or null when there is no session or it couldn't be refreshed. Callers share one request. */
export function refreshAccessToken(): Promise<string | null> {
  refreshing ??= refresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function refresh(): Promise<string | null> {
  const token = await getRefreshToken();
  if (!token) return null; // signed out
  if (isExpired(token)) {
    await endSession();
    return null;
  }
  try {
    const result = await authTokenRefreshCreate({ body: { refresh: token } });
    // Signed out (or in as someone else) while the request was out: don't bring the old session back.
    if ((await getRefreshToken()) !== token) return null;
    // The server may rotate the refresh token; keep whichever it sent.
    await saveTokens({ access: result.access, refresh: result.refresh || token });
    return result.access;
  } catch (e) {
    if (ResponseError.is(e) && (e.status === 400 || e.status === 401)) await endSession();
    return null;
  }
}

/**
 * The access token to send, refreshed first when it is about to expire. Null when signed out.
 * If the refresh can't be made (no connection), the old token goes anyway and the 401 path retries.
 */
export async function getFreshAccessToken(): Promise<string | null> {
  const access = await getAccessToken();
  if (!access || !isExpired(access, LEEWAY_SECONDS)) return access;
  return (await refreshAccessToken()) ?? (await getAccessToken());
}
