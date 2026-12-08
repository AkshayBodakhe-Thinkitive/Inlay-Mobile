import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { addNetworkStateListener } from 'expo-network';
import { AppState, Platform } from 'react-native';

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
    },
  },
});

/** Empties the cache, so the next person on this phone sees nothing of the last patient. Call on sign-out. */
export function clearQueryCache() {
  queryClient.clear();
}

// On a phone there are no browser focus or online events, so tell TanStack Query when the app
// comes back to the foreground (stale data refetches) and when the network drops or returns
// (queries pause, then resume). The web build gets both from the browser already.
if (Platform.OS !== 'web') {
  focusManager.setEventListener((setFocused) => {
    const subscription = AppState.addEventListener('change', (state) =>
      setFocused(state === 'active'),
    );
    return () => subscription.remove();
  });

  onlineManager.setEventListener((setOnline) => {
    const subscription = addNetworkStateListener((state) =>
      setOnline(state.isConnected !== false && state.isInternetReachable !== false),
    );
    return () => subscription.remove();
  });
}
