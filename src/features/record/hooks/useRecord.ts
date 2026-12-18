import { useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';

import { QUERY_ROOTS } from '@/shared/api/queryKeys';
import { useLoadState } from '@/shared/hooks/useLoadState';

import {
  getBiomarker,
  getBiomarkers,
  getRecordCategories,
  getRecordItem,
  getRecordItems,
  getReport,
  getTimeline,
} from '../services/recordService';
import type { ItemDetailKind, RecordKind } from '../types';

export const recordKeys = {
  categories: [...QUERY_ROOTS.record, 'categories'] as const,
  biomarkers: [...QUERY_ROOTS.record, 'biomarkers'] as const,
  biomarker: (id: string) => [...QUERY_ROOTS.record, 'biomarker', id] as const,
  report: (id: string) => [...QUERY_ROOTS.record, 'report', id] as const,
  items: (kind: RecordKind) => [...QUERY_ROOTS.record, 'items', kind] as const,
  item: (id: string, kind?: ItemDetailKind) => [...QUERY_ROOTS.record, 'item', kind ?? '', id] as const,
  timeline: [...QUERY_ROOTS.record, 'timeline'] as const,
};

/**
 * TanStack Query won't cache `undefined`, which the services return for an unknown id. Store
 * null instead, and turn it back into undefined for the screen.
 */
const orNull =
  <T>(load: () => Promise<T | undefined>) =>
  async () =>
    (await load()) ?? null;

/** The shape the record screens read: data, loading until the first answer, failed and why. */
function useResult<T>(q: UseQueryResult<T>) {
  const data: NonNullable<T> | undefined = q.data ?? undefined;
  return { data, ...useLoadState(q) };
}

export function useBiomarkers() {
  return useResult(useQuery({ queryKey: recordKeys.biomarkers, queryFn: getBiomarkers }));
}

export function useBiomarker(id: string) {
  return useResult(
    useQuery({ queryKey: recordKeys.biomarker(id), queryFn: orNull(() => getBiomarker(id)) }),
  );
}

export function useReport(id: string) {
  return useResult(useQuery({ queryKey: recordKeys.report(id), queryFn: orNull(() => getReport(id)) }));
}

export function useRecordItems(kind: RecordKind) {
  return useResult(useQuery({ queryKey: recordKeys.items(kind), queryFn: () => getRecordItems(kind) }));
}

export function useRecordItem(id: string, kind?: ItemDetailKind) {
  return useResult(
    useQuery({ queryKey: recordKeys.item(id, kind), queryFn: orNull(() => getRecordItem(id, kind)) }),
  );
}

export function useRecordCategories() {
  return useResult(useQuery({ queryKey: recordKeys.categories, queryFn: getRecordCategories }));
}

/** The record's timeline, newest first (INLAY-452). */
export function useTimeline() {
  return useResult(useQuery({ queryKey: recordKeys.timeline, queryFn: getTimeline }));
}

/** Pull to refresh on the Record tab: every part of the record, medicines included. */
export function useRefreshRecord() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: QUERY_ROOTS.record }),
      client.invalidateQueries({ queryKey: QUERY_ROOTS.medications }),
    ]);
}

