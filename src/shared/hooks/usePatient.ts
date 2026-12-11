import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_ROOTS } from '@/shared/api/queryKeys';
import {
  confirmPatientDetails,
  getCareTeam,
  getPatientDetails,
} from '@/shared/services/patientService';
import type { PatientDetails } from '@/shared/types/patient';

const KEYS = {
  details: [...QUERY_ROOTS.me, 'details'],
  careTeam: [...QUERY_ROOTS.me, 'care-team'],
} as const;

/**
 * The patient's own account data stays cached until Log out (clearQueryCache), in memory only:
 * it's never dropped when no screen shows it, and it's reloaded in the background when older than
 * five minutes. Profile and Home show it at once.
 */
export const ACCOUNT_CACHE = { gcTime: Infinity, staleTime: 5 * 60_000 } as const;

export const patientDetailsQuery = queryOptions({
  queryKey: KEYS.details,
  queryFn: getPatientDetails,
  ...ACCOUNT_CACHE,
});

export const careTeamQuery = queryOptions({
  queryKey: KEYS.careTeam,
  queryFn: getCareTeam,
  ...ACCOUNT_CACHE,
});

/** Who the signed-in patient is. Loaded once and shared by every screen that shows it. */
export function usePatientDetails() {
  return useQuery(patientDetailsQuery);
}

/** The patient's doctor and practice. */
export function useCareTeam() {
  return useQuery(careTeamQuery);
}

/** "Is this you?" → Continue. Refreshes the details so they carry the confirmation. */
export function useConfirmDetails() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: confirmPatientDetails,
    onSuccess: () => client.invalidateQueries({ queryKey: KEYS.details }),
  });
}

/** The name to greet the patient by: their preferred name, else their first name. */
export function greetingName(details: PatientDetails | undefined) {
  return details ? details.preferredName || details.firstName : '';
}

/** "OB" for Olivia Bennett: shown where there's no photo. */
export function patientInitials(details: PatientDetails | undefined) {
  if (!details) return '';
  return [details.firstName, details.lastName]
    .map((n) => n.trim()[0] ?? '')
    .join('')
    .toUpperCase();
}
