import {
  queryOptions,
  useMutation,
  usePrefetchQuery,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { QUERY_ROOTS } from '@/shared/api/queryKeys';
import { useLoadState } from '@/shared/hooks/useLoadState';
import {
  ACCOUNT_CACHE,
  careTeamQuery,
  patientDetailsQuery,
  useCareTeam,
  usePatientDetails,
} from '@/shared/hooks/usePatient';

import {
  getConnections,
  getMe,
  getSharing,
  requestRecordExport,
  withdrawSharing,
} from '../services/profileService';

const KEYS = {
  me: QUERY_ROOTS.me,
  connections: [...QUERY_ROOTS.me, 'connections'],
  sharing: [...QUERY_ROOTS.me, 'consent'],
} as const;

// Account data: cached until Log out, like the patient's details (ACCOUNT_CACHE).
const meQuery = queryOptions({ queryKey: KEYS.me, queryFn: getMe, ...ACCOUNT_CACHE });
const connectionsQuery = queryOptions({
  queryKey: KEYS.connections,
  queryFn: getConnections,
  ...ACCOUNT_CACHE,
});
const sharingQuery = queryOptions({ queryKey: KEYS.sharing, queryFn: getSharing, ...ACCOUNT_CACHE });

/** Loads everything Profile shows ahead of time (called on Home), so Profile opens without loading. */
export function usePrefetchProfile() {
  usePrefetchQuery(patientDetailsQuery);
  usePrefetchQuery(careTeamQuery);
  usePrefetchQuery(meQuery);
  usePrefetchQuery(connectionsQuery);
}

/** The patient's photo for Home's header (null shows initials). Shares Profile's account data. */
export function usePatientPhoto() {
  return useQuery(meQuery).data?.photoUrl ?? null;
}

/** "2026-11-23T10:20:00Z" → "Nov 23" this year, "Nov 23, 2025" before it. */
export function shortDate(iso: string, now = new Date()) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  });
}

/** Everything Profile shows: who the patient is, their doctor and practice, and what's connected. */
export function useProfile() {
  const details = usePatientDetails();
  const me = useQuery(meQuery);
  const careTeam = useCareTeam();
  const connections = useQuery(connectionsQuery);
  const c = connections.data;
  const load = useLoadState(details, me);
  return {
    ...load,
    /** Pull to refresh: everything on the page, the doctor and connections included. */
    refresh: () => Promise.all([load.refresh(), careTeam.refetch(), connections.refetch()]),
    details: details.data,
    me: me.data,
    careTeam: careTeam.data,
    /** Undefined until it has loaded. */
    connectedCount: c ? c.records.length + c.devices.length : undefined,
    devices: c?.devices ?? [],
  };
}

/** Access: the sharing permission and the record systems connected. */
export function useAccess() {
  const sharing = useQuery(sharingQuery);
  const connections = useQuery(connectionsQuery);
  const load = useLoadState(sharing);
  return {
    ...load,
    refresh: () => Promise.all([load.refresh(), connections.refetch()]),
    sharing: sharing.data,
    records: connections.data?.records ?? [],
    devices: connections.data?.devices ?? [],
  };
}

/** Stop sharing. Refreshes the patient's account (Profile, Access) and Home afterwards. */
export function useWithdrawSharing() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: withdrawSharing,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: QUERY_ROOTS.me }),
        client.invalidateQueries({ queryKey: QUERY_ROOTS.home }),
      ]),
  });
}

/** Download my record: starts the export, which is emailed. */
export function useRecordExport() {
  return useMutation({ mutationFn: requestRecordExport });
}
