import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { addNetworkStateListener, getNetworkStateAsync } from 'expo-network';
import { AppState, Platform } from 'react-native';

import { isConnected } from '@/shared/services/connection';

/*
 * The one TanStack Query cache for the app (see docs/project-arch/api-workflow.html).
 *
 * Hooks call services through useQuery / useMutation; services still decide between mock data
 * and the API. The cache lives in memory only. It holds health data, so it is never written to
 * disk, and it must be cleared when the patient signs out (clearQueryCache).
 */

/** A 4xx means the server rejected the request, so asking again gives the same answer. */
const isRejected = (e: unknown) =>
  isAxiosError(e) && !!e.response && e.response.status >= 400 && e.response.status < 500;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Fresh for a minute: opening the same screen again shows the cached data at once,
      // without a spinner or a new request.
      staleTime: 60_000,
      retry: (failures, error) => !isRejected(error) && failures < 2,
    },
    mutations: {
      // A write is never repeated on its own: the patient decides whether to try again.
      retry: false,
      // Offline, a write fails at once ("You're offline…") instead of waiting with a spinner;
      // nothing is queued to send later.
      networkMode: 'always',
    },
  },
});

/** Empties the cache, so the next person on this phone sees nothing of the last patient. Call on sign-out. */
export function clearQueryCache() {
  queryClient.clear();
}

/** How often to ask the phone again while offline. */
const OFFLINE_RECHECK_MS = 4000;

// On a phone there are no browser focus or online events, so tell TanStack Query when the app
// comes back to the foreground (stale data refetches) and when the network drops or returns
// (queries pause, then resume). The web build gets both from the browser, but only as changes,
// so it starts from the browser's own answer: the page may open offline.
if (Platform.OS === 'web') {
  if (typeof navigator !== 'undefined') onlineManager.setOnline(navigator.onLine !== false);
} else {
  focusManager.setEventListener((setFocused) => {
    const subscription = AppState.addEventListener('change', (state) =>
      setFocused(state === 'active'),
    );
    return () => subscription.remove();
  });

  onlineManager.setEventListener((setOnline) => {
    const check = () =>
      void getNetworkStateAsync()
        .then((state) => setOnline(isConnected(state)))
        .catch(() => {});
    // The listener only reports changes, so ask once at launch: the app may open offline.
    check();
    const subscription = addNetworkStateListener((state) => setOnline(isConnected(state)));
    // The change events can miss the connection coming back (the iOS simulator does), so while
    // offline ask again every few seconds, and whenever the app returns to the foreground.
    const timer = setInterval(() => {
      if (!onlineManager.isOnline()) check();
    }, OFFLINE_RECHECK_MS);
    const foreground = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      subscription.remove();
      clearInterval(timer);
      foreground.remove();
    };
  });
}
