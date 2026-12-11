import { onlineManager } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { RefreshControl } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { checkConnection } from '@/shared/services/connection';

/** The spinner never outstays this, even if the server is slow. */
const MAX_SPIN_MS = 10_000;

/**
 * Pull to refresh for a scrolling screen: give the returned element to the ScrollView's
 * `refreshControl`. `refresh` reloads what the screen shows. Offline, the spinner stops at once
 * (the offline bar already says why), since a reload would only wait for the connection.
 */
export function usePullToRefresh(refresh: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      if (onlineManager.isOnline() || (await checkConnection())) {
        await Promise.race([refresh(), new Promise((done) => setTimeout(done, MAX_SPIN_MS))]);
      }
    } catch {
      // The screen shows its own error state.
    } finally {
      setRefreshing(false);
    }
  }, [refresh]);

  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={() => void onRefresh()}
      tintColor={Colors.primary}
      colors={[Colors.primary]}
    />
  );
}
