import { useCareTeam } from '@/shared/hooks/usePatient';
import type { CareTeam } from '@/shared/types/patient';
import { formatPhone } from '@/shared/utils/phone';

/**
 * The patient's practice, for the "call us" line when a side effect is reported. Undefined until
 * it has loaded (the line is left out until then).
 */
export function usePractice(): { name: string; phone: string } | undefined {
  const team = useCareTeam().data;
  return team?.location.phone
    ? { name: team.practiceName, phone: formatPhone(team.location.phone) }
    : undefined;
}

/** "Maya Patel, MD" → "Dr. Patel". */
export function doctorName(team: CareTeam | undefined) {
  const name = team?.physician.name.split(',')[0].trim();
  const last = name?.split(/\s+/).pop();
  return last ? `Dr. ${last}` : 'Your doctor';
}

/** How the record names the patient's doctor: "Dr. Patel", or "Your doctor" until it has loaded. */
export function useDoctor() {
  return doctorName(useCareTeam().data);
}
