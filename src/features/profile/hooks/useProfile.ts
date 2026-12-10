import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_ROOTS } from '@/shared/api/queryKeys';

import {
  getCareTeam,
  getConnections,
  getMe,
  getSharing,
  requestRecordExport,
  withdrawSharing,
} from '../services/profileService';

const KEYS = {
  me: QUERY_ROOTS.me,
  careTeam: [...QUERY_ROOTS.me, 'care-team'],
  connections: [...QUERY_ROOTS.me, 'connections'],
  sharing: [...QUERY_ROOTS.me, 'consent'],
} as const;

/** "+18585550100" → "(858) 555-0100". Anything that isn't a US number is shown as given. */
export function formatPhone(e164: string) {
  const m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : e164;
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
  const me = useQuery({ queryKey: KEYS.me, queryFn: getMe });
  const careTeam = useQuery({ queryKey: KEYS.careTeam, queryFn: getCareTeam });
  const connections = useQuery({ queryKey: KEYS.connections, queryFn: getConnections });
  const c = connections.data;
  return {
    loading: me.isPending,
    failed: me.isError,
    me: me.data,
    careTeam: careTeam.data,
    /** Undefined until it has loaded. */
    connectedCount: c ? c.records.length + c.devices.length : undefined,
    devices: c?.devices ?? [],
  };
}

/** Access: the sharing permission and the record systems connected. */
export function useAccess() {
  const sharing = useQuery({ queryKey: KEYS.sharing, queryFn: getSharing });
  const connections = useQuery({ queryKey: KEYS.connections, queryFn: getConnections });
  return {
    loading: sharing.isPending,
    failed: sharing.isError,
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
