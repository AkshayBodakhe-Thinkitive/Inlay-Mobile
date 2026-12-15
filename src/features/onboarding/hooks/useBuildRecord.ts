import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { useLoadState } from '@/shared/hooks/useLoadState';

import { getRecordSync } from '../services/ehrService';
import type { RecordSync } from '../types';
import { totalRecords } from '../utils/recordShare';
import { onboardingKeys } from './queryKeys';

/** Ask how the first record pull is going every 4 s while it runs (20 s to a few minutes). */
const POLL_MS = 4000;

/** The first record pull, polled while it runs. */
export function useRecordSync() {
  const query = useQuery({
    queryKey: onboardingKeys.recordSync,
    queryFn: getRecordSync,
    staleTime: 0,
    refetchInterval: (q) => (q.state.data?.status === 'running' ? POLL_MS : false),
  });
  return { sync: query.data, ...useLoadState(query) };
}

/*
 * The build is paced on screen: providers turn up one by one, then each kind of record lands.
 * The pace runs toward what the server has so far, and only finishes once the pull is done. The
 * mock pull is done from the start, so the sample plays straight through.
 */
const PROVIDER_MS = 900;
const KIND_MS = 240;
const ORGANIZE_MS = 900;
/** How many record groups there can be ("Your record is ready"), for the progress while running. */
const GROUP_COUNT = 8;

export type BuildStage = 'finding' | 'collecting' | 'organizing' | 'done' | 'failed';

export const STAGE_TEXT: Record<'finding' | 'collecting' | 'organizing', string> = {
  finding: 'Finding your providers',
  collecting: 'Collecting your records',
  organizing: 'Organizing your record',
};

/** How many providers have turned up, then how many kinds of record are in. */
export function useBuildRecord(sync: RecordSync) {
  const providerCount = sync.providers.length;
  const kindCount = sync.kinds.length;
  const finished = sync.status === 'done';
  const [found, setFound] = useState(0);
  const [landed, setLanded] = useState(0);
  const [organized, setOrganized] = useState(false);

  const stage: BuildStage =
    sync.status === 'failed' || sync.status === 'not_connected'
      ? 'failed'
      : found < providerCount
        ? 'finding'
        : landed < kindCount || !finished
          ? 'collecting'
          : organized
            ? 'done'
            : 'organizing';

  const percent = Math.round(
    stage === 'finding'
      ? (found / providerCount) * 35
      : stage === 'collecting'
        ? 35 + (landed / (finished ? kindCount : Math.max(kindCount, GROUP_COUNT))) * 55
        : stage === 'organizing'
          ? 94
          : 100,
  );

  useEffect(() => {
    const next: [number, () => void] | undefined =
      stage === 'finding'
        ? [PROVIDER_MS, () => setFound((n) => n + 1)]
        : stage === 'collecting' && landed < kindCount
          ? [KIND_MS, () => setLanded((n) => n + 1)]
          : stage === 'organizing'
            ? [ORGANIZE_MS, () => setOrganized(true)]
            : undefined; // waiting for the server, done, or failed
    if (!next) return;
    const timer = setTimeout(next[1], next[0]);
    return () => clearTimeout(timer);
  }, [stage, found, landed, kindCount]);

  return {
    stage,
    done: stage === 'done',
    failed: stage === 'failed',
    percent,
    /** Records that have landed so far. */
    total: totalRecords(sync.kinds.slice(0, landed)),
  };
}
