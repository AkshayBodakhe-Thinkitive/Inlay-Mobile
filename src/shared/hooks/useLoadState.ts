import type { UseQueryResult } from '@tanstack/react-query';

import { problemOf, type Problem } from '@/shared/api/problem';

import { useOnline } from './useOnline';

/**
 * What a screen shows while its data loads. Offline, a query waits (paused) instead of failing;
 * that shows as failed with problem "offline" rather than "Loading…" forever. The waiting query
 * still loads by itself once the phone is back online.
 * A query that already has data never counts as failed: when a later reload fails, the screen
 * keeps showing what it has.
 */
export function useLoadState(...queries: UseQueryResult<unknown>[]): {
  loading: boolean;
  failed: boolean;
  problem: Problem | undefined;
  retry: () => void;
  /** Reloads every query (pull to refresh). */
  refresh: () => Promise<unknown>;
} {
  useOnline(); // re-render when the connection changes, so the problem stays current
  const failedQuery = queries.find((q) => q.isError && q.data === undefined);
  const waitingOffline = queries.some((q) => q.isPending && q.isPaused);
  return {
    loading: !failedQuery && !waitingOffline && queries.some((q) => q.isPending),
    failed: !!failedQuery || waitingOffline,
    problem: waitingOffline ? 'offline' : failedQuery ? problemOf(failedQuery.error) : undefined,
    retry: () => {
      for (const q of queries) if (q.isError || q.isPending) void q.refetch();
    },
    refresh: () => Promise.all(queries.map((q) => q.refetch())),
  };
}
