import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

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

/** Who the signed-in patient is. Loaded once and shared by every screen that shows it. */
export function usePatientDetails() {
  return useQuery({ queryKey: KEYS.details, queryFn: getPatientDetails });
}

/** The patient's doctor and practice. */
export function useCareTeam() {
  return useQuery({ queryKey: KEYS.careTeam, queryFn: getCareTeam });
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
